
## 3. Content

### 3.1 Modes

| Mode | Players | P | In one line |
|---|---|---|---|
| **Deep Trouble** | 1 to 10, bots fill up to 8 | 1 | Section 2. The main game. Alone with bots it is the practice mode |
| **Odd Fish** | 2 is perfect, up to 8 | 2 | Your friend hides among identical wind-ups. Spot the human |
| **Blackwater** | 2 to 10, bots fill up to 6 | 2 | Lights out, one known Hunter. Hide, work, get out. Grown from the current quick hunt |
| **Night Shift** | 1 to 4 against bots | 3 | Five nights, rising difficulty, one perk after each night |

The lobby preselects by people in the room: 1 = Deep Trouble with 7 bots, 2 = Odd Fish, 3 or more = Deep Trouble.

**Odd Fish (duel).** The hub and one wing are open. All workers look the same: grey suit, brass key, no names.

| | Watchman | Odd Fish |
|---|---|---|
| Goal | Net the human before time runs out | Finish 4 dirty jobs out of 7 stations that only you see marked |
| Speed / look | 4.8 m/s, big coat and lamp, sees 8 m | 3.0 m/s in "worker gait": constant speed, 8 directions, steps of at least 0.4 s. Bots walk with the same code |
| Tools | **Net** x3: range 3.5 m, 0.5 s throw. A wrong worker cries and leaves. **Whistle** (20 s cooldown): 0.5 s of audible breath, then everyone must stand still for 1.6 s. **Paint** x3: marks a worker with a dot | **Dirty job:** 3 s at a station in the normal work pose. The machine sputters 5 s later, when you should be gone. **Snip** (20 s cooldown, range 1.6 m): cuts a worker's key. It falls over 3 s later and counts as one job |
| Round won by | Net on the human, or time over | 4 jobs, or all nets wasted |

- Workers react to the whistle after 0.15 to 0.45 s. Stopping before the whistle is as suspicious as stopping late.
- With several Odd Fish the Watchmen must net all of them. A netted fish may drop a plate somewhere every 15 s to distract.
- Round 120 s, swap sides, first to 3 points. About 8 minutes in total. Time left on the clock breaks ties.
- After every round the tape shows: `You looked straight at Ana for 14 seconds.` with the lamp trail on the map.

| People | Watchmen | Odd Fish | Workers | Jobs needed (team) | Nets each |
|---|---|---|---|---|---|
| 2 | 1 | 1 | 10 | 4 | 3 |
| 3 | 1 | 2 | 10 | 6 | 4 |
| 4 | 2 | 2 | 10 | 6 | 2 |
| 5 to 6 | 2 | 3 to 4 | 9 | 9 | 3 |
| 7 to 8 | 3 | 4 to 5 | 8 | 12 | 3 |

**Blackwater (hunt).** The whole map in the dark. Crew see with a helmet lamp (cone 70 degrees, 6.5 m, plus a 1.8 m circle). The Hunter is a Lurker in its true form: big, slow breath you can hear from 10 m, glowing eyes.

- 150 s on the clock. A solo job takes 3 s off, a buddy job 9 s. Then **Red Tide**: three pods open and stay open for 35 s. Crew win if a third of the starting crew (rounded up) gets out. Everyone who gets out scores.
- Hunter 4.9 m/s against 4.5 m/s, sees 9 m, attack 1.6 m, 3 s pause after a catch. During Red Tide it gets a ping of the nearest crew member every 6 s.
- **Lockers**, two per room. When the Hunter comes within 4 m of yours, a ring shrinks: tap at the right moment, three times, faster each time. A miss makes you burp a bubble that rattles the door. Opening an empty locker slaps the Hunter with a fish (1.2 s stun), so checking every locker is a bad plan.
- **Caught players change sides.** They become Remoras, tiny fast fish that nibble (target at 70% speed for 1.5 s, 8 s cooldown) and point (shows a crew member to the Hunter for 1 s, 12 s cooldown). Nobody sits out.
- One Hunter up to 7 players, two from 8. The Hunter role rotates. A room of two plays with four bots as crew.

**Night Shift (campaign).** Humans are always crew. Stars per night: get out, finish without ejecting crew, lose nobody. After each night choose one of three perks for the rest of the run.

| Night | Map | Bots | Players / Lurkers | Twist |
|---|---|---|---|---|
| 1 | Reef Lab | Easy | 6 / 1 | none |
| 2 | Reef Lab | Normal | 7 / 1 | Slip & Slide |
| 3 | Black Trench | Normal | 8 / 2 | Fog Bank |
| 4 | Black Trench | Hard | 8 / 2 | Loud Boots |
| 5 | Reef Lab | Hard | 9 / 2 | Starts in Tide 3 light with one wing gone |

Perks: Big Lungs (+10 s on critical timers) · Second Wind (survive one kill) · Lucky Wrench (solo jobs +0.5 unit) · Night Eyes (+1.5 m sight) · Spare Key (open slammed doors alone in 1.5 s) · Good Listener (one more fact in the Lab report).

### 3.2 Maps

Both maps are rings about 60 m wide with a hub in the middle, three wings that can flood, ten rooms, twenty job stations and three tunnel networks. Halls are glass tunnels, 3 m wide. Every hall end has a bulkhead door.

**Reef Lab (P1).** The current lab with its eight rooms in their old places, plus Galley and Greenhouse. Bright turquoise, coral, fish, manta shadows gliding over the floor. Watch system: **four porthole cameras** with a console in Sonar. You see one camera at a time and swipe to change. The camera's light turns red while somebody is watching.

**Black Trench (P2).** A drilling station on a cliff in the dark. Orange work lamps, black water, a giant eye that passes the windows. A ring around an open **moonpool** where the sub floats. Two **current tubes** outside the hull carry anybody one way in 2.4 s, screaming. Watch system: a **door log** in Servers with the last eight passes at four gates (colour and seconds ago). Extra sabotage: Reverse Flow.

Both maps: a **vitals** screen in Med bay shows who is alive, before anyone finds the body.

| Reef Lab room | Wing | Landmark | Solo jobs |
|---|---|---|---|
| Control | hub | Hologram globe on the meeting table | Scrub the Porthole, Aim the Dish |
| Dock | hub | Purple sub in its cradle | Fill 'er Up, Weld the Crack |
| Aquarium | west | Three-metre tank with Inky the octopus | Pop the Bubbles, Feed Inky |
| Pumps | west | Red valve wheels, steam | Vent the Steam, Unclog the Filter |
| Cargo | west | Yellow crates, crane on a rail | Stack the Crates, Sort the Catch |
| Sonar | north | Wall of round green screens | Track Signals, Tune the Radio |
| Galley | north | Noodle pot as big as a player | Cook the Noodles, Unclog the Filter |
| Reactor | east | Orange generator, pulsing core | Connect Wires, Weld the Crack |
| Med bay | east | Scanner arch, vitals screen | Check the Pulse, Body Scan |
| Greenhouse | east | Purple and green jungle under lamps | Water the Kelp, Shoo the Crabs |

| Black Trench room | Wing | Landmark | Solo jobs |
|---|---|---|---|
| Bridge | hub | Panorama window, meeting table | Tune the Radio, Aim the Dish |
| Moonpool | hub | Open black water, floating sub | Fill 'er Up, Scrub the Porthole |
| Drill | west | Drill tower through the floor | Drill the Core, Weld the Crack |
| Smelter | west | Glowing crucible | Vent the Steam, Connect Wires |
| Winch | west | Cable drum taller than a player | Stack the Crates, Unclog the Filter |
| Specimens | east | Glass jars with things that blink | Sort the Catch, Feed Inky (a baby anglerfish here) |
| Servers | east | Humming towers, door log | Track Signals, Connect Wires |
| Med bay | east | Scanner arch, vitals screen | Check the Pulse, Body Scan |
| Mess hall | south | Long table, spinning lazy Susan | Cook the Noodles, Shoo the Crabs |
| Bunks | south | Stacked beds, washing machine | Make the Beds, Pop the Bubbles |

**Layout data, in metres.** `rect = [x, y, width, height]`, y grows towards the camera. Checked by script: no overlaps, every hall meets its two rooms, no point blocks a doorway, and all seven flood states stay connected with at least two breach valves, one breaker panel, three pods and one kind of buddy job. Mean walk between stations 6.1 to 8.9 s, longest run to the sub 12.4 s. The solid table is `[x, y, radius]`. `window` is the T junction of the long glass hall. It stays open while the north or the east wing is dry.

```json
@@MAPS@@
```

- 1 m = 10 of today's deck units. All rects sit on the 10-unit grid that `deck.js` needs.
- Camera eyes and door gates cover a circle of 5 m.
- Pressure Breach uses the two dry valves that are farthest apart. Blackout uses a random dry panel.
- Lockers for Blackwater stand in the south-west and north-east corner of each room, 1 m from the walls, shifted along the wall if a hatch or station is there.

### 3.3 Movement and senses

| Value | Number |
|---|---|
| Walk / run finales / ghost | 4.3 / 4.6 / 7.0 m/s |
| Body radius for collisions, height, width with gills | 0.36 m, 1.7 m, 1.9 m |
| Sight: crew / Lurker | 6.5 / 8.5 m, blocked by walls |
| Sight in Blackout | Cone 70 degrees and 6.5 m in walking direction, plus a 1.8 m circle. Lurkers see normally |
| Use / kill / report / button | 1.6 / 1.6 / 2.4 / 2.2 m |
| Hearing: hatch, kill, shield pop, snore | 8 / 5 / 12 / 4 m |

### 3.4 Kits

Everybody has exactly one round kit button. The role card shows the icon and one sentence of at most eight words.

**Crew kits**

| Kit | Card text | Numbers | Counterplay for Lurkers | P |
|---|---|---|---|---|
| Deckhand | See how many are in each room | **Sonar:** head count per room for 6 s, cooldown 30 s (as today) | Counts have no names. Stand with others | 1 |
| Medic | Give someone a shield bubble | One charge per tide, range 2.4 m, not on yourself, lasts until the next meeting. A kill attempt pops it: loud, attacker's cooldown 12 s, Medic gets a ping | Attack somebody else, or pop it on purpose far away | 1 |
| Plumber | Use tunnels and weld hatches shut | 6 s inside, cooldown 20 s. One weld per tide, holds for the round, 1.5 s of work | Being seen at a hatch makes a Plumber look guilty. Accuse them | 1 |
| Spark | Flash everyone close to you | 5 m circle: 1.6 s blind, 3 s no kills. Cooldown 35 s | It blinds crew too. Kill in the confusion after it | 2 |
| Tracker | Stick a tag on someone | Range 2.0 m, dot on your map for 45 s, turns into "?" inside a tunnel. Cooldown 40 s | Walk an innocent route while tagged | 2 |
| Lookout | Drop buoys that remember visitors | Two buoys, 3 m circle, last four visitors by colour, shown to you in meetings | Take tunnels around it. A Mimic feeds it a false colour | 2 |
| Coroner | Read what a body tells you | Stand by a body for 2.5 s before reporting: exact time, and "left on foot" or "left by tunnel" with a direction | Hide the body (Janitor), or report it first | 2 |
| Captain | Once: your vote counts three times | One use per round, chosen before voting. The reveal shows it | The Captain is marked from then on | 3 |

**Lurker kits.** Every Lurker also has Kill, tunnels, sabotage, 8.5 m sight and sees partners in red.

| Kit | Card text | Numbers | Counterplay for crew | P |
|---|---|---|---|---|
| Stalker | Sprint for a moment | x1.7 speed for 1.5 s, cooldown 25 s | The sprint leaves a wake that stays for 2 s | 1 |
| Inkjet | Fill the room with ink | 4 m cloud for 8 s, sight inside 1.2 m, cooldown 30 s | Walk out and count who comes out | 1 |
| Puffer | Shoot a dart. They inflate and pop | Replaces the normal kill. Range 4 m, silent. Swelling starts after 4 s, pops 10 s later. Victim moves at 70% and does not know who did it | Anybody burps the victim: hold Use for 1.5 s. The victim zooms around the room like a balloon and lives | 1 |
| Mimic | Wear someone else's look | Touch a player within 2.4 m to copy, then 14 s disguise. Change takes 1 s and slurps (6 m). Cooldown 32 s. Leaves a green puddle for 5 s | Two Golds in two rooms. Body Scan and Tracker see through it | 2 |
| Janitor | Drag bodies and hide them | Carry at 70% speed, drop in a hatch or locker: 1.5 s. Leaves a wet streak for 10 s. The body only appears in the next Lab report | Vitals screen, wet streaks | 2 |

**Drifters.** They count as neither side. All personal wins leave the round running.

| Kit | Card text | Numbers | P |
|---|---|---|---|
| Clownfish | Get yourself voted out | **Honk:** fakes a hatch clank or a kill noise where you stand, cooldown 20 s. When voted out: circus music, confetti, everyone who voted for you wears a **red nose** until the next round, the tide loses 15 s | 1 |
| Barnacle | Your host must win. Cling to them | You secretly get a random host. **Cling:** ride on the host's head for up to 10 s, cooldown 15 s, visible to all. Host dead: you become a Deckhand | 2 |
| Hermit | Take the kit of a body | Stand on a body for 2 s: you take that role, the body can no longer be read. You win with the new side. No body taken: no win | 3 |

**Who gets what.** The host picks the spice. A lobby with someone who has played fewer than three rounds starts on Mild.

| Spice | Crew kits in the bag | Lurker kits | Drifters |
|---|---|---|---|
| Mild | Medic, Plumber, the rest are Deckhands | Stalker, Inkjet | none |
| Medium (default) | One each of Medic, Plumber, Spark, Tracker, Lookout, then Deckhands. At least a third stay Deckhands | Stalker, Inkjet, Puffer, Mimic | Clownfish with 6, 7, 9 or 10 players (table 2.11) |
| Wild | Everything, no duplicates | Everything | 1 from 6 players, 2 from 9 |

**Fair deal.** Weight in the Lurker draw = 1 / (1 + 2 x times Lurker tonight). Never three rounds in a row. A bot has 0.6 of a human's weight, so people get the fun part more often.

### 3.5 Jobs

All jobs open as a panel over the world. The world stays visible at the edges and keeps running. Being hit closes the panel. Tapping outside leaves it. Others see a work animation and a progress ring over the head, for real and for fake work alike. Each job ends with a loud, juicy finish. The host deals a seed, the client plays, the host checks the answer against the seed and refuses anything faster than the minimum time.

| Job | You do | Done when | Typical / minimum | P |
|---|---|---|---|---|
| Pop the Bubbles | Tap rising bubbles, the golden one pops its neighbours | 10 popped | 6 / 2.0 s | 1 |
| Feed Inky | Drag fish to the octopus while its mouth is open | 4 eaten | 7 / 3.0 s | 1 |
| Track Signals | Tap a blip when the sweep line crosses it | 4 hits | 8 / 4.0 s | 1 |
| Tune the Radio | Turn the knob until the two waves match | 3 stations | 8 / 3.5 s | 2 |
| Connect Wires | Drag four cables to the matching symbol, sparks fly | 4 plugged | 6 / 2.0 s | 1 |
| Weld the Crack | Trace the crack with the torch, stay on the line | 100% sealed | 7 / 3.0 s | 1 |
| Vent the Steam | Spin three wheels with a circular drag | Needle in green, 3 times | 8 / 3.0 s | 1 |
| Unclog the Filter | Grab gunk and pull until it snaps | 4 strands | 6 / 2.4 s | 1 |
| Stack the Crates | A hook swings, tap to drop, build a tower | 4 crates | 9 / 4.0 s | 1 |
| Sort the Catch | Flick fish left, boots right, faster and faster | 10 sorted | 8 / 3.5 s | 1 |
| Fill 'er Up | Hold to pump, let go inside the green band | 3 cells | 7 / 3.0 s | 1 |
| Check the Pulse | Tap back a four-beat heart rhythm | 2 rounds | 7 / 3.5 s | 2 |
| Body Scan | Stand still on the pad. Hologram for everybody nearby: **proof of crew** | 7 s | 7 / 7.0 s | 1 |
| Cook the Noodles | Ingredients in ticket order, then flip | 5 + flip | 8 / 3.0 s | 2 |
| Water the Kelp | Sweep the hose, plants pop up | 5 plants | 7 / 2.5 s | 2 |
| Shoo the Crabs | Tap crabs running over the panel | 8 crabs | 6 / 2.4 s | 2 |
| Scrub the Porthole | Wipe algae off the glass, a whale waves behind it | 92% clean | 7 / 2.5 s | 1 |
| Aim the Dish | Keep the ring on a drifting satellite | 4 s on target | 7 / 4.0 s | 2 |
| Drill the Core | Hold to drill, let go before it overheats | 3 layers | 8 / 4.0 s | 2 |
| Make the Beds | Swipe four crumpled blankets flat | 4 beds | 5 / 1.6 s | 3 |

Body Scan: one per player per round, one person at a time. Lurkers and Drifters cannot start it. It is never dealt as a normal job in Tide 1.

**Buddy jobs.** Cyan icon with two heads on every map. The first player at a spot sends up a light beam and a "Buddy needed" call (20 m). When both spots are taken the pair does a high five and starts. A Lurker sees a small red fish button **Spoil it**. If switched on, the job looks like a success for both, but takes 2 units off the charge, and the next Lab report counts it as spoiled. Not spoiling gives the crew 3 units and the Lurker an alibi. Both choices are good, which is the point.

| Buddy job | You do | Length | P |
|---|---|---|---|
| Twin Crank | Two handles, strokes strictly alternating: you, me, you, me. Off beat, the handle hits back | 12 strokes, about 8 s | 1 |
| Heavy Crate | Carry one crate together to the sub. The crate follows the average of both sticks, up to 3.0 m/s. Pull apart for 1 s and it drops on your toes | 20 to 28 m, about 12 s | 1 |
| Crossed Keys | Two rooms, one shared countdown. Both turn on "NOW" within 0.4 s. Each sees the other's ready light | 3 turns, about 8 s | 2 |
| Blind Claw | One sees the tank and taps arrows, the other moves the claw and sees only the arrows | 3 pearls, about 12 s | 2 |

### 3.6 Sabotage

First sabotage 15 s after a tide starts, then 28 s after the last one ended. Partners share the cooldown. Slam has its own 25 s per Lurker.

| Sabotage | Effect | How the crew fixes it | Critical | P |
|---|---|---|---|---|
| Pressure Breach | Water bursts in, 40 s to live | Two valves in two rooms, **both held at the same time** for 2.2 s | yes | 1 |
| Blackout | Crew sight becomes a helmet lamp cone | Five breakers on one panel, 1 s each. Two people work in parallel. Comes back alone after 40 s | no | 1 |
| Kraken Grip | An arm smashes in and sits on the emergency button. Slaps everyone within 2.5 m every 3 s, 4 m knock-back | 24 hits. One person needs 12 s, three need 4 s | no | 1 |
| Slam | Closes all doors of the room you are in for 8 s, or of the nearest room if you stand in a hall | One pushes 5 s, two push 1.5 s | no | 1 |
| Code Red | 45 s. Four sea symbols in one room, the keypad in another | The reader shouts, or taps symbols to show them to everybody for 4 s. The typist enters them. A mistake costs 5 s | yes | 2 |
| Static | Map, sonar, charge bar and arrows are gone | Any two Tune the Radio panels. Comes back alone after 35 s | no | 2 |
| Reverse Flow | Trench only, replaces Static there: tubes run backwards for 30 s | Wait, or enjoy the ride | no | 3 |

Lurkers can stand at a valve or a panel and only pretend. The panel shows how many hands are really on it.

### 3.7 Ghosts

Dead players see everything, move through walls at 7.0 m/s and stay useful. They cannot tell the living what they know.

- **Plankton Rush (P1).** Three glowing swarms swirl through the lab. Collect motes, dash with x1.6 for 0.8 s (3 s cooldown), five within 3 s count double. For crew ghosts 12 motes are one charge unit, at most three units per ghost and tide. For Lurker ghosts 12 motes take 2 s off the partner's kill cooldown.
- **Haunt (P2).** 30 motes collected by all ghosts fill the haunt meter. Whoever fills it triggers a prank in a **random** room with living people: plates fly, lamps flicker, a plant hops, a voice giggles. The room is never chosen by the ghost, so it is no signal.
- **Ghost bets (P2).** In every meeting ghosts bet with one tap on who leaves. Right: 10 pearls.
- **Peanut gallery (P1).** Ghosts have their own emotes and see each other's comments. The victim gets one free taunt to the killer.

### 3.8 Tide Cards

After each round three cards are drawn, everybody taps one, most votes win, ties are drawn. The first round of an evening has none.

| Card | What changes | P |
|---|---|---|
| Small Fry | Everybody at 55% size, speed 5.0, squeaky voices, kill range 1.2 m | 2 |
| Slip & Slide | Wet floors. It takes 0.7 s to stop | 2 |
| Uniform Day | Everyone is grey and nameless until the meeting | 2 |
| Fog Bank | Sight 4.5 m for everybody | 2 |
| Rush Hour | Tides 55 / 50 / 45 s, speed x1.2, cooldowns x0.7 | 2 |
| Open Ballot | Votes are visible at once and can be changed until the end | 2 |
| Tied Together | For the first 30 s of each tide pairs hang on a 5 m rope | 3 |
| Tadpoles | The first victim of each tide comes back as a tiny mute tadpole. It does jobs, runs around the killer's feet and is ignored | 3 |
| Loud Boots | Steps show as ripples through walls, 14 m | 3 |
| Side Bets | Everybody gets a silly secret goal for 25 pearls: "Get accused twice", "Stand on the table" | 3 |
| Golden Boots | One proven crew member wears golden boots. If they die, Lurker cooldowns drop by 8 s | 3 |
| Total Strangers | One Lurker more, and Lurkers do not know each other | 3 |
