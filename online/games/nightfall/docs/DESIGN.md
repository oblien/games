# Undertow: online game design

For the technical director and the engineers. The game id stays `nightfall`. Everything here is a decision.
Priority column **P**: 1 = the game does not work without it, 2 = part of the finished release, 3 = built last and cut first. Section 10 has the cut order.

## 0. The game on one page

- **What it is.** Hidden roles in a cute underwater lab that is sinking. Crew charge the escape sub. Lurkers remove people and lie about it.
- **What makes it ours, in order of importance:**
  1. **Tides.** The sea takes one wing of the lab after each tide. Ten rooms, then seven or eight, then four or five. Everybody is pushed together.
  2. **Buddy jobs.** The best jobs need two axolotls. One of them can be a Lurker, who may secretly spoil the job.
  3. **Statements.** In a meeting everyone answers "Where were you?" with two taps, at the same moment. The game draws a red string between stories that do not match. Works without voice, and bots speak the same language.
  4. **No ending by arithmetic.** A round ends with a chase to the exits or a vote, never with "impostors equal crew, game over".
  5. **Truth Tape.** The result screen replays the best lies next to what really happened.
- **Who can play.** 1 to 10 people. Wind-up bots fill the lab. Two friends get their own mode (Odd Fish).
- **Online.** Runs in any normal ONVO room with the host's browser as conductor. Each seat receives a sealed private view, so a guest cannot peek, not even with developer tools. The trusted `@rules` referee takes over when an operator has installed it.
- **Round length.** 3 to 6 minutes. A dead player always has a game to play.

## 1. Concept

### 1.1 Three concepts, one decision

| | A. Classic Plus | B. Loose Lips | C. The Lab Is Sinking |
|---|---|---|---|
| Idea | The Among Us structure with more roles, tasks and maps | A lying contest. The lab is a short prologue to a long, structured meeting | Hidden roles in a lab that floods wing by wing. Big jobs need two people. Rounds end in a run |
| Laughs | Come from the friends only | Built in: the game exposes the lies | Built in: forced pairs, physical slapstick, panic at the exits |
| Without voice | Quiet and flat | Strong | Good |
| With 2 to 4 people | Weak | Weak | Good with bots |
| Weakness | A clone. Early victims wait. Ends on arithmetic | Throws away the lab, which is the identity of this game | Needs one new rule explained (the tide) |

**Decision: C is the game, and its meetings are B.** A only lends the words everybody already knows: jobs, bodies, vents, vote. The lab, the axolotls, the sonar, the two-valve flood, the lights, the tunnels and the quick hunt of the current build all survive.

### 1.2 Pitch

**Undertow is a party game about best friends in a sinking reef lab: every big job needs a buddy, the sea takes a wing with every tide, and one of your buddies is the reason the crew keeps getting smaller.**

### 1.3 Fantasy

- **Crew:** a very small, very brave engineer in yellow boots who is in far over its head.
- **Lurker:** an adorable face that everybody trusts, with a terrible secret and four seconds to invent an alibi.
- **Drifter:** the idiot with a private agenda.

### 1.4 Why it is better with friends

You know how your friends lie. The game keeps creating moments that test this: being alone with one person for a 12 second job, two stories that do not match, a voice shouting "crab, star, crab, SQUID", and a door that only opens when somebody pushes with you.

### 1.5 What makes people laugh (each one is a built mechanic)

1. Red string: "You said you were with me!" "I never said that!"
2. The Puffer victim inflates like a balloon and waddles through the lab looking for a friend to burp it.
3. Heavy Crate: two people steer one crate with two sticks.
4. Code Red: one player shouts sea animals, another one types them in wrong.
5. The Kraken arm slaps people across the room.
6. Last words, then the torpedo tube, with the face squashed against the glass.
7. Whoever votes out the Clownfish wears a red nose until the next round.
8. Truth Tape: `Gold said: "Med bay, alone."` Stamp: **LIE**. `Gold was in the tunnel under Cargo.`

### 1.6 What makes them press rematch

- The next round already has a twist: the group votes on one of three **Tide Cards** on the result screen.
- Fair deal: whoever has not been a Lurker tonight is the most likely next one.
- Grudge line: "Mint has voted you out twice tonight."
- The night's leader wears the **crown crab** in the next round. Everybody can see it. Everybody has opinions about it.
- One tap on **Ready**. The next round starts by itself.

### 1.7 Words used in the game

| Word | Meaning |
|---|---|
| Crew / Lurker / Drifter | Good side (aqua) / killer side (red) / own agenda (gold) |
| Tide | One stretch of free play, 90, 80, then 70 seconds |
| Charge | Battery of the sub. The crew's progress bar |
| Job / Buddy job | Mini game for one / for two |
| Tunnel | The vents |
| Kit | The one special ability of a role |
| Wind-up | A bot. It has a brass key turning on its back |

## 2. How a round plays (mode Deep Trouble)

### 2.1 Moment to moment

- **Crew, every 10 to 20 seconds:** pick the nearest job, run there past other people, play a 6 to 9 second mini game, remember who was in the room. Then the real decision: a safe solo job (+1) or a buddy job (+3) with somebody you do not quite trust.
- **Lurker, every 10 to 20 seconds:** act busy, find out who is alone, choose between a kill, a sabotage that splits a group, or an honest buddy job that buys trust. Prepare the alibi while walking.
- **Everybody, about every 80 seconds:** a meeting.

### 2.2 Timeline with 8 players

| Time | What | Length |
|---|---|---|
| 0:00 | Role card, camera drops into the lab | 6 s |
| 0:06 | **Tide 1**, ten rooms, daylight | 90 s |
| | Siren. A wing floods. Meeting | 40 s typical, 48 s maximum |
| | **Tide 2**, seven or eight rooms, dusk | 80 s |
| | Siren. Second wing floods. Meeting | 40 s |
| | **Tide 3**, four or five rooms, red light, ankle-deep water | 70 s |
| | **Last Breath** vote, or earlier one of the runs | 25 to 35 s |
| | Results, Truth Tape, card vote, auto start | 20 s |

### 2.3 The tide clock

- It counts only during free play. Meetings pause it.
- At zero the siren sounds, everybody is brought to the table, the wing floods on camera (2.5 s) and a meeting starts.
- The wing that floods next is announced one tide ahead: "NEXT TO FLOOD: WEST WING". Pipes there drip, lamps flicker, a sign blinks on the map.
- The hub (two rooms) never floods. At most two wings flood.
- With 4 or 5 players one wing is under water from the start.
- A body report or button press starts a meeting early. With 20 s or less on the clock this meeting counts as the tide meeting. Otherwise the clock continues afterwards with at least 30 s.
- After every meeting all players start at the table.

### 2.4 Charge

- At the start and after every meeting each player gets **3 solo jobs** in three different dry rooms. Unfinished ones expire. The very first job of a round is within 10 m of the table.
- Solo job +1 unit. Buddy job +3 units. When your three are done you get bonus jobs one at a time (+1), so nobody is ever without a goal.
- Two buddy jobs are open at any time (one if five or fewer players live). A finished one reopens elsewhere after 10 s.
- Lurkers and Drifters get the same panels. Their work adds nothing.
- The public bar moves in steps every 10 s. Nobody can prove a fake by staring at the bar.
- Goal = crew at the start x the factor in 2.11.

### 2.5 Kills, bodies, tunnels

- **Kill:** range 1.6 m with a clear line. The Lurker lunges onto the victim (0.35 s) and is stuck for 0.5 s. The victim sees a 1.4 s close-up of who did it and becomes a ghost.
- **Body:** a pair of yellow boots, a limp tail and a thin bubble trail. No blood, ever. It stays until the next meeting. Report range 2.4 m.
- **Tunnels:** three separate networks per map. Enter 0.4 s, travel to a linked hatch 1.2 s, hide inside for up to 10 s, 8 s cooldown after leaving. The lid clanks (audible within 8 m) and whoever climbs out leaves **wet footprints for 6 s**.
- **Panic:** a crew member who sees a body gets wide eyes and arms in the air for 2 s. Everybody close by can read that.

### 2.6 The meeting

| Phase | Length | What happens |
|---|---|---|
| Slam | 2.5 s | Glass crack, big portraits: "GOLD FOUND PINK · REACTOR". Then the **Lab report**: how cold the body is (5 s steps), "Buddy jobs: 2 done, 1 spoiled", "Hatch sounds: 3" |
| Statements | 9 s | Everyone answers "Where were you?" at once. Room chip and face chip, truth preselected, one tap sends. All answers pop up together. Red strings appear |
| Floor | 28 s | Tap a face, then Accuse, Defend, Ask or Vote. Voting is open from the first second. Drops to 5 s when 75% have voted, ends 1.5 s after the last vote |
| Reveal | 3.5 s | Votes roll in as coloured pearls, one by one, with a drum |
| Exit | 5 s | Last words, torpedo tube, "Mint was crew." Nobody out: 2 s |

Options for the floor: Short 18 s, Normal 28 s, Long 60 s (for voice groups).

**Sentences.** The whole conversation is made of claims. Players tap them, bots understand them, the Truth Tape checks them.

| Claim | Sentence | Chips |
|---|---|---|
| alibi | "I was in {room} with {player or nobody}." | your real room first, then neighbours, then all rooms. Faces you really saw first |
| saw | "I saw {player} {act} in {room}." | next to the body · use a tunnel · chase someone · fake a job · run away · fix the sabotage |
| accuse | "It's {player}. {reason}" | Followed me · Story doesn't match · Near the body · Spoiled our job · Gut feeling |
| defend | "Not {player}. {reason}" | Was with me · Saw the body scan · Clean buddy job · Acts normal |
| ask | "{player}, where were you?" | the target gets a one-tap answer row |
| role | "I'm the {kit}." | any kit, true or not |
| answer | | Yes · No · Liar! · I can explain · Ha ha |

- One claim per 2 s, eight per meeting. The speaker's axolotl points, shrugs or bangs on the table.
- **Spotlight:** two accusers within 6 s put a player in the spotlight for 5 s. The card grows, the defence chips are large, and answers there are free of the limit.
- **Heat:** each card glows from aqua to red with the number of different accusers. Decoration only, it has no rule effect.
- **Alibi helper.** Lurkers and Drifters see three suggested alibis marked Safe (you saw nobody there), Bold (you saw someone there) and True. It uses only what this player saw, so it can be wrong.

**Red strings** connect two cards when their claims cannot both be true. They never say who lies.

1. A says "with B", and B names another room, another partner or nobody.
2. A and B both say the same room, each with nobody.
3. A says "I saw B in X", and B's alibi names another room.

**Vote rules.** The top player leaves only with more votes than Skip and without a tie. Votes are sealed until the reveal. Options: names on votes (default on), reveal on exit Side (default) / Full role / Nothing.

**Emergency button** in the hub: one press per player per round, not in the first 15 s of a tide, not during a critical sabotage, not while the Kraken sits on it.

### 2.7 Finales

| Finale | Trigger | Exit | Opens | Length | Crew wins when |
|---|---|---|---|---|---|
| **Launch** | Charge 100% | The sub in the hub | at once | 25 s | half of the living crew is aboard (rounded up) |
| **Last Swim** | Living Lurkers equal or outnumber everyone else alive | Escape pods in random dry rooms, as many as living Lurkers, shown to all when they open | after 12 s | 35 s | one crew member is aboard |
| **Last Breath** | Tide 3 runs out | A vote without Skip, 30 s. A tie gives a 10 s run-off | | 30 s | the vote hits any Lurker |

Both runs are one system with different numbers.

- **Masks off:** the eyes of Lurkers glow and their names turn red for everybody. No more secrets, only running.
- Everybody moves at 4.6 m/s. Every crew member has one dash (x1.8 for 1 s). Doors and sabotages are off. Lurkers keep their tunnels. Kill cooldown 8 s in Launch, 6 s in Last Swim.
- Boarding takes 0.8 s at the hatch and is final. The passenger waves from the window. Drifters may board but do not count.
- No crew alive: Lurkers win at once.

### 2.8 Who wins

| Side | Wins by |
|---|---|
| Crew | Launch · Last Swim · Last Breath · every Lurker voted out |
| Lurkers | Failed Launch · failed Last Swim · missed Last Breath · a critical sabotage runs out · no crew alive |
| Clownfish | Gets voted out (personal win, the round goes on) |
| Barnacle | Its host is on the winning side and alive (personal win) |

### 2.9 Comebacks

- **Crew:** Last Swim and Last Breath give one real chance from any position. Ghosts keep charging the sub. With three or fewer crew alive all jobs count double.
- **Lurkers:** when a partner is voted out, the other gets the kill cooldown cut by 40% once and a fresh kit charge. From 75% charge on, the sabotage cooldown is 30% shorter.
- **A lone Lurker** (4 to 7 players) carries two kits instead of one.

### 2.10 Depending on each other, getting in each other's way

| Situation | You need others | Others can hurt you |
|---|---|---|
| Buddy job | Two people, both ends | The partner spoils it, or uses the quiet corner |
| Pressure Breach | Two valves held at the same time in two rooms | The valve rooms are lonely |
| Code Red | A reader and a typist | The reader can call out wrong symbols |
| Slammed door | Two push it open in 1.5 s, one needs 5 s | |
| Kraken | More hands, faster | It slaps people into each other |
| Medic bubble, burping a Puffer victim | Your life | |
| Spark flash | Saves you | Blinds your friends too |
| Statement | A witness who confirms you | Anyone can claim anything |

### 2.11 Default numbers by lobby size

| Players | Lurkers | Drifters | First kill after | After a meeting | Kill cooldown | Charge goal | Model: crew wins, Reef / Trench | Model: minutes |
|---|---|---|---|---|---|---|---|---|
| 4 | 1 | 0 | 20 s | 22 s | 30 s | 3 x 8 = 24 | 49% / 51% | 2.4 |
| 5 | 1 | 0 | 20 s | 22 s | 28 s | 4 x 8 = 32 | 55% / 58% | 3.2 |
| 6 | 1 | 1 | 16 s | 18 s | 24 s | 4 x 9 = 36 | 66% / 62% | 3.7 |
| 7 | 1 | 1 | 14 s | 15 s | 22 s | 5 x 9 = 45 | 70% / 66% | 4.0 |
| 8 | 2 | 0 | 24 s | 30 s | 36 s | 6 x 7 = 42 | 50% / 50% | 3.8 |
| 9 | 2 | 1 | 20 s | 26 s | 32 s | 6 x 7 = 42 | 55% / 52% | 4.1 |
| 10 | 2 | 1 | 18 s | 24 s | 30 s | 7 x 7 = 49 | 54% / 56% | 4.3 |

**Where these come from.** A coarse simulation on the two layouts below, 300 rounds per row and map. It models walking, jobs, sight lines, kills, reports, votes and both runs. It does not model kits, lies, the alibi helper or slow humans, so real rounds run longer and 6 to 7 players come out closer to even once the lone Lurker has two kits. Treat the numbers as starting values.

What the simulation changed in this design:

- With the usual genre values (kill every 24 s, two Lurkers from 7 players, end on equal numbers) Lurkers won 69 to 97% of rounds with 7 or more players, and the sub was on average less than half charged when the round ended. That is why kills are slower, and why equal numbers start a chase instead of ending the round.
- With one more pod than Lurkers the crew escaped in 62 to 72% of equal-numbers chases. With as many pods as Lurkers it is 29 to 37% one against one and 45 to 53% two against two. The second rule is in.
- With 8 to 10 players 84 to 95% of modelled rounds end in a run, not in a vote.

**Task for the core engineer:** replace this model with real bot against bot rounds in Node (200 per lobby size) and keep the crew between 45 and 60% on Normal.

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
{
"reef": {
  "size": [60,44],
  "rooms": {
    "control": {"name":"Control","wing":"hub","rect":[23,14,14,13]},
    "dock": {"name":"Dock","wing":"hub","rect":[20,32,17,10]},
    "aquarium": {"name":"Aquarium","wing":"west","rect":[2,3,12,11]},
    "pumps": {"name":"Pumps","wing":"west","rect":[4,18,10,7]},
    "cargo": {"name":"Cargo","wing":"west","rect":[1,29,12,11]},
    "sonar": {"name":"Sonar","wing":"north","rect":[20,1,11,8]},
    "galley": {"name":"Galley","wing":"north","rect":[35,1,9,8]},
    "reactor": {"name":"Reactor","wing":"east","rect":[48,3,11,11]},
    "med": {"name":"Med bay","wing":"east","rect":[46,18,12,9]},
    "greenhouse": {"name":"Greenhouse","wing":"east","rect":[43,31,12,10]}
  },
  "halls": [
    {"a":"aquarium","b":"sonar","rect":[14,5,6,3]}, {"a":"sonar","b":"galley","rect":[31,4,4,3]},
    {"a":"galley","b":"reactor","rect":[44,5,4,3]}, {"a":"sonar","b":"control","rect":[25,9,3,5]},
    {"a":"galley","b":"window","rect":[40,9,3,11]}, {"a":"control","b":"window","rect":[37,20,6,3]},
    {"a":"window","b":"med","rect":[43,20,3,3]}, {"a":"aquarium","b":"pumps","rect":[7,14,3,4]},
    {"a":"pumps","b":"control","rect":[14,20,9,3]}, {"a":"pumps","b":"cargo","rect":[6,25,3,4]},
    {"a":"cargo","b":"dock","rect":[13,35,7,3]}, {"a":"control","b":"dock","rect":[28,27,3,5]},
    {"a":"reactor","b":"med","rect":[52,14,3,4]}, {"a":"med","b":"greenhouse","rect":[49,27,3,4]},
    {"a":"dock","b":"greenhouse","rect":[37,35,6,3]}
  ],
  "stations": {
    "aquarium": [[5,5],[11,5]], "sonar": [[23,3],[28.5,3]], "galley": [[37.5,3],[42,3]],
    "reactor": [[51,5],[56.5,5]], "pumps": [[6,20],[12,20]], "control": [[25,16],[35,16]],
    "med": [[48.5,20],[55.5,20]], "cargo": [[4,31],[10.5,31]], "dock": [[23,34],[34,34]],
    "greenhouse": [[45.5,33],[52.5,33]]
  },
  "solids": [],
  "button": [30,20.5],
  "table": [30,18.8,1.2],
  "sub": [28.5,39.5],
  "spawns": [[33.1,18.3],[33.3,19.6],[32.9,20.9],[32,21.9],[30.7,22.4],[29.3,22.4],[28,21.9],[27.1,20.9],[26.7,19.6],[26.9,18.3]],
  "pods": {"dock":[22,40],"control":[24.4,18],"aquarium":[3.5,12.5],"cargo":[11,38.5],"sonar":[23.6,5.5],"galley":[42.5,7.5],"reactor":[49.5,12.5],"greenhouse":[44.5,39.5]},
  "hatches": {"amber":{"aquarium":[12.5,12.5],"pumps":[5.5,23.5],"cargo":[2.5,38]},"cyan":{"sonar":[29.5,7.5],"control":[24.5,25.5],"dock":[35.5,40.5]},"red":{"galley":[36.5,7.5],"reactor":[57.5,12.5],"med":[47.5,25.5],"greenhouse":[53.5,39.5]}},
  "tubes": [],
  "breach": {"pumps":[9,23.8],"reactor":[53.5,12.6],"sonar":[22,7.8],"greenhouse":[49,39.8],"dock":[24.4,40.8]},
  "codeRed": {"reader":[31.5,15.2],"keypad":[32.2,33.4]},
  "breakers": {"pumps":[12.8,23.6],"med":[57,25],"dock":[21.4,34]},
  "watch": {"kind":"cameras","console":[25.5,2.4],"eyes":[[17,6.5],[41.5,14],[16.5,36.5],[53.5,16]]},
  "vitals": [52,25.6],
  "kraken": [30,23.8],
  "duo": {
    "crank": [{"room":"cargo","a":[4,35],"b":[8,35]},{"room":"galley","a":[38,6],"b":[41,6]},{"room":"dock","a":[25.5,36.6],"b":[31.5,36.6]}],
    "crate": [{"room":"cargo","a":[7,38],"to":[28.5,38]},{"room":"greenhouse","a":[49,35.6],"to":[28.5,38]}],
    "keys": [{"a":[35.8,23.9],"rooms":["control","reactor"],"b":[57.8,8.5]},{"a":[35.8,23.9],"rooms":["control","aquarium"],"b":[3.2,8.5]}],
    "claw": [{"room":"aquarium","a":[6.5,9.5],"b":[10,9.5]},{"room":"med","a":[50,23],"b":[54,23]}]
  }
},
"trench": {
  "size": [62,46],
  "rooms": {
    "bridge": {"name":"Bridge","wing":"hub","rect":[24,2,14,9]},
    "moonpool": {"name":"Moonpool","wing":"hub","rect":[23,17,16,13]},
    "drill": {"name":"Drill","wing":"west","rect":[2,2,13,10]},
    "smelter": {"name":"Smelter","wing":"west","rect":[2,17,11,10]},
    "winch": {"name":"Winch","wing":"west","rect":[3,32,12,10]},
    "specimens": {"name":"Specimens","wing":"east","rect":[47,2,13,10]},
    "servers": {"name":"Servers","wing":"east","rect":[49,17,11,10]},
    "med": {"name":"Med bay","wing":"east","rect":[47,32,12,10]},
    "mess": {"name":"Mess hall","wing":"south","rect":[20,35,10,9]},
    "bunks": {"name":"Bunks","wing":"south","rect":[34,35,10,9]}
  },
  "halls": [
    {"a":"drill","b":"bridge","rect":[15,5,9,3]}, {"a":"bridge","b":"specimens","rect":[38,5,9,3]},
    {"a":"bridge","b":"moonpool","rect":[30,11,3,6]}, {"a":"drill","b":"smelter","rect":[6,12,3,5]},
    {"a":"smelter","b":"moonpool","rect":[13,21,10,3]}, {"a":"smelter","b":"winch","rect":[7,27,3,5]},
    {"a":"specimens","b":"servers","rect":[53,12,3,5]}, {"a":"moonpool","b":"servers","rect":[39,21,10,3]},
    {"a":"servers","b":"med","rect":[52,27,3,5]}, {"a":"winch","b":"mess","rect":[15,38,5,3]},
    {"a":"mess","b":"bunks","rect":[30,38,4,3]}, {"a":"bunks","b":"med","rect":[44,38,3,3]},
    {"a":"moonpool","b":"mess","rect":[25,30,3,5]}, {"a":"moonpool","b":"bunks","rect":[35,30,3,5]}
  ],
  "stations": {
    "bridge": [[26,4],[35,4]], "moonpool": [[24.5,19],[37.5,19]], "drill": [[5,4],[11.5,4]],
    "smelter": [[4,19],[10.5,19]], "winch": [[7.5,34],[12.5,39]], "specimens": [[50,4],[56.5,4]],
    "servers": [[51,19],[57.5,19]], "med": [[50,34],[55,34]], "mess": [[22,37],[28,37]],
    "bunks": [[36,37],[42,37]]
  },
  "solids": [[28,21,6,5]],
  "button": [31,7.5],
  "table": [31,5.8,1.2],
  "sub": [31,27.5],
  "spawns": [[34.1,5.3],[34.3,6.6],[33.9,7.9],[33,8.9],[31.7,9.4],[30.3,9.4],[29,8.9],[28.1,7.9],[27.7,6.6],[27.9,5.3]],
  "pods": {"bridge":[25.5,9.5],"moonpool":[37.5,28.5],"drill":[3.5,7],"winch":[4.5,40.5],"specimens":[58.5,6],"med":[57.5,40.5],"mess":[28.5,42.5],"bunks":[35.5,42.5]},
  "hatches": {"amber":{"drill":[13.5,10.5],"smelter":[3.5,25.5],"moonpool":[24.5,28.5]},"cyan":{"bridge":[36.5,3.5],"specimens":[48.5,10.5],"servers":[58.5,25.5]},"red":{"winch":[13.5,33.5],"mess":[21.5,42.5],"bunks":[42.5,42.5],"med":[48.5,33.5]}},
  "tubes": [{"from":"winch","to":"drill","a":[4.5,33.5],"b":[3.5,10.5]},{"from":"specimens","to":"med","a":[58.5,10.5],"b":[57.5,33.5]}],
  "breach": {"smelter":[8.6,25.8],"servers":[56.4,25.8],"moonpool":[37.8,26.2],"mess":[25,42.8],"drill":[3.2,8.6]},
  "codeRed": {"reader":[31,3.2],"keypad":[34.6,18.4]},
  "breakers": {"drill":[8.3,3.4],"med":[57.8,37],"moonpool":[24.4,25.6]},
  "watch": {"kind":"doorlog","console":[54.2,18.6],"eyes":[[18,22.5],[44,22.5],[31.5,14],[32,39.5]]},
  "vitals": [53,40.6],
  "kraken": [31,23.5],
  "duo": {
    "crank": [{"room":"winch","a":[6,38],"b":[10,38]},{"room":"mess","a":[23.5,40],"b":[27,40]}],
    "crate": [{"room":"drill","a":[8.5,8.2],"to":[28.6,28]},{"room":"med","a":[53,37.4],"to":[33.4,28]}],
    "keys": [{"a":[26,7],"rooms":["bridge","smelter"],"b":[11.8,25.6]},{"a":[26,7],"rooms":["bridge","servers"],"b":[58.8,22]}],
    "claw": [{"room":"specimens","a":[52,7.4],"b":[56,7.4]},{"room":"bunks","a":[37.4,40],"b":[40.8,40]}]
  }
}
}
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

## 4. Bots

Bots are **wind-ups**: axolotls with a turning brass key on the back and a name tag in italics. They run inside the conductor, use the same inputs as people (stick, buttons, claims) and receive only the private view of their seat. They never read secret state. They think five times per second, spread over the ticks.

### 4.1 Crew bot, in order of priority

1. Someone is inflating nearby: burp them. A body in sight: panic, then report.
2. Critical sabotage: go to the nearest site that has fewer hands than it needs. Otherwise keep working.
3. Alone with someone at 60 or more suspicion: walk to the nearest group.
4. Somebody waits at a buddy job within 18 m and has under 50 suspicion: join.
5. Next solo job, 75% the nearest one. Between jobs idle for 1 to 4 s: look at fish, wave, stretch.
6. In Tide 3 or after two deaths: prefer jobs in rooms with other people.

### 4.2 Suspicion

Everyone starts at 30 plus or minus 8. Range 0 to 100. Facts only count if this bot saw or heard them.

| Fact | Points |
|---|---|
| Saw the kill | set to 100 |
| Saw them use a tunnel / they claimed Plumber earlier | +60 / +25 |
| Last person seen with the victim, up to 20 s before | +30 |
| Within 8 m of a fresh body | +35 |
| Own spoiled buddy job (only one that tide / more than one) | +45 / +25 |
| Their alibi contradicts my memory | +40 |
| Red string to somebody else | +15 each |
| Job animation clearly too short | +12 |
| Accused by someone I trust (under 35) | +10 |
| Defended by someone I trust | -10 |
| Clean buddy job with me | -12 |
| Alone with me for 8 s and I am alive | -6 |
| Saw their Body Scan | set to 5 |

**Vote:** highest suspicion, if it reaches the threshold, otherwise Skip. In Last Breath always the highest. **Fairness:** at most two bots accuse the same human in one meeting unless a single fact is worth 60 or more. Bots vote one after another, 4 to 14 s after the floor opens.

### 4.3 Talking

- Alibi after 1.5 to 6 s, from memory, with the mix-up rate below. Then at most three claims per meeting, the strongest fact first.
- They answer "Where were you?" within 2 s. When accused they answer with their best witness, or they accuse back.
- They comment on people's claims: agree, "Liar!" or "Ha ha". So a solo player gets a real conversation.

### 4.4 Lurker bot

- Walks a believable job route and looks for a target that is alone. Conditions for a kill: cooldown ready, range, nobody else in its own view.
- Before a kill it looks left and right for 0.6 s. While a kill is ready its **key turns faster**. People learn to watch the keys.
- After a kill: tunnel if a hatch is within 4 m and nobody watches, otherwise a room at least two halls away. Sometimes it reports its own kill.
- With a human partner it pings its next target 3 s in advance and never spoils the partner's alibi.
- Buddy jobs: spoils 35% of them, never the first one.

### 4.5 Difficulty

| | Easy | Normal | Hard |
|---|---|---|---|
| Reaction to a body | 1.5 to 3.0 s | 0.8 to 1.8 s | 0.4 to 1.0 s |
| Memory | 20 s | 40 s | 75 s |
| Names the wrong room | 20% | 8% | 2% |
| Vote threshold | 70 | 60 | 52 |
| Job time compared to a good human | x1.5 | x1.2 | x1.0 |
| Lurker waits after the cooldown | 6 to 14 s | 2 to 8 s | 0 to 4 s |
| Lurker kills although someone is 5 m or farther away | 15% | 4% | never |
| Lurker uses a tunnel in plain sight | 20% | 6% | 1% |
| Fake job lasts, compared to a real one | 45 to 70% | 60 to 95% | 85 to 115% |
| Lurker alibi | any room | a room where it met nobody | a room where it really was seen up to 40 s ago |

### 4.6 Characters

| Name | Habit | In meetings |
|---|---|---|
| Fizz | Zigzags, panics easily | Threshold 10 lower, accuses first |
| Noodle | Drifts to the noodle pot between jobs | "I was in Galley." Often true |
| Biscuit | Picks a favourite person and follows them | Defends the favourite whatever happened |
| Turnip | Very slow, stops to look at fish | Votes last, says "Ha ha" |
| Gadget | Takes the farthest job | Talks a lot, sure of everything, 15% wrong |
| Pearl | Keeps her distance | Speaks only with a fact worth 50 |
| Rascal | Stands in doorways, honks | One joke accusation per round |
| Crumb | Hurries to every sabotage | Asks everyone, presses the button at 70 suspicion |
| Dot | Copies the nearest person | Repeats the last claim, votes with the majority |

### 4.7 Mistakes people can read and enjoy

The fast key. The look left and right. A fake job that ends too early. Biscuit defending the killer. A third bot at a valve that needs one. Running from a body to fetch a friend instead of reporting (10%). Naming the wrong room, which strings up an innocent.

### 4.8 Bots in the other modes

- **Odd Fish workers:** walk, work 2 to 6 s, sometimes hesitate, turn around or bump into a wall (about once in 15 s per bot), so a human mistake is not automatically a give-away.
- **Blackwater crew:** hide when the Hunter is within 7 m and a locker within 8 m. Fail a breath tap in 25 / 12 / 5% of cases. **Hunter bot:** runs to the last place it saw someone, listens, opens one locker in three.

## 5. The first 60 seconds (phone, invite link)

| Time | On screen | The player does | Feels like |
|---|---|---|---|
| 0 s | ONVO join screen, then the chase artwork with a bubble progress bar. First playable under 6 MB | waits | A bubble rises for every loaded file |
| 4 s | No menu. An airlock opens and your axolotl plops into the Dock, wet, shaking itself. Big name tag "YOU". A thumb ghost draws a circle: **Drag to walk** | walks | It squeaks. Friends wave back at once |
| 9 s | A round puffer fish lies on the floor. **Run into it** | kicks it across the room | Honk. There are two goals and a score. People already shout |
| 15 s | One button pulses: **Wave** opens eight emotes | taps | Everyone near sees it |
| 20 s | The host presses Start. Lights go blue, 3, 2, 1, bubbles fill the screen | | Music drops out |
| 24 s | **Role card**, one icon, one sentence, one button to try: "You're CREW. Charge the sub. Find the Lurker." Below: "Your kit: Medic. Give someone a shield bubble" | reads two lines | A deep note for Lurkers, a bright one for crew. Same length, so nobody hears the difference in the room |
| 30 s | The lab. A yellow line of bubbles on the floor leads to the first job, 10 m away. The pill says **Pop the Bubbles · 9 m** | walks | Fish outside, a manta shadow crosses the floor |
| 35 s | The big button lights up: **USE** | taps | |
| 37 s | Job panel. The first bubble has a finger on it | pops ten bubbles | Each pop is one note higher, the golden one plays a chord |
| 45 s | "+1 charge". The bar at the top jumps. Next arrow | walks on | |
| 50 s | A cyan beam: **Buddy needed** | joins a friend | High five |
| 60 s | Door slams somewhere, somebody screams on voice | | They are in |

**Hints instead of a tutorial.** One line above the big button, once each, stored in `game.storage`, never during a chase or meeting:

`Yellow is your job` · `Cyan needs two people` · `Boots without an owner? Report!` · `The sea takes the west wing next` · `Two taps: where were you, and with whom` · `A red string means two stories don't match` · `You're a ghost. Catch the plankton` · `Only you see the red buttons` · `Hatches clank. Wait until you're alone` · `Eyes glow: run!`

First-time Lurkers get a 30% longer first cooldown and a small tip after 10 s: "Join a buddy job. Nobody suspects a good colleague."

## 6. HUD, screens, controls

Type: **Lilita One** for titles, numbers and buttons, **Nunito 800/900** for text (both already in the captured game rainbow-mower, keep their licence notice). Smallest text 13 px. Existing tokens stay: ink `#071733`, pane `#071d3d`, yellow `#ffda3a`, aqua `#63f8e5`, danger `#ff627b`. All positions respect the `viewport` insets.

### 6.1 Playing

```
Portrait 390 x 844                       Landscape 844 x 390
+------------------------------------+   +--------------------------------------------------------+
| (ONVO bar, keep clear)             |   | (ONVO bar, keep clear)                                 |
| [kit] CREW     (wave) 1:12   [map] |   | [kit] CREW   (wave) 1:12   [#### charge ##|....]  [map]|
| [######## charge 48% ##|.........] |   |                                                        |
|                                    |   |                                                        |
|               world                |   |                       world                            |
|                                    |   |                                                        |
| <- Reactor (arrow on the edge)     |   | <- Reactor                                             |
|                                    |   |                                                        |
|     [ Connect Wires · 14 m ]       |   |                [ Connect Wires · 14 m ]       (KIT)    |
| (emote)                  (REPORT)  |   | (emote)                               (REPORT)         |
|   .---.                    (KIT)   |   |   .---.                                                |
|  ( (o) )         (SABO) (( USE ))  |   |  ( (o) )                       (SABO)     (( USE ))    |
+------------------------------------+   +--------------------------------------------------------+
```

- Big button 84 px, others 60 px, 14 px apart. The stick floats: it appears where the left thumb lands (left 45%, lower 55%).
- The big button always shows the best action: Board, Burp, Fix, Job, Buddy job, Push door, Hatch, Meeting. **Report is a separate, pulsing yellow button**, so nobody hits it by accident.
- Lurkers: the big button is **KILL** (grey with countdown, red with the target's face when ready). KIT sits above it, SABO to its left, USE above SABO. SABO opens a fan of up to six icons. One slide and release starts one.
- People you can see who stand beyond the screen edge show as small faces on that edge.
- Tide clock: a small wave that rises as time runs out. Last 15 s: shakes and ticks.
- Red screen edge, siren icon and one instruction during a critical sabotage: `PRESSURE 34 s · Hold both valves · Pumps 1/1 · Reactor 0/1`.
- Tapping the map opens it full size with jobs, wing that floods next and kit information. Tapping a room walks there (as today).

### 6.2 Job panel

```
+------------------------------------+
| Connect Wires              ( x )   |
|  +------------------------------+  |   Slides up from below, 62% of the height in
|  |  O~~~~~~~~~~\                |  |   portrait, right 55% in landscape. The world
|  |  A           \~~~~~~~~~~  A  |  |   stays visible and dimmed. Someone who comes
|  |  #                        O  |  |   close shows up in the dimmed part.
|  |  *                        *  |  |
|  +------------------------------+  |
+------------------------------------+
```

### 6.3 Meeting

```
+------------------------------------+
| GOLD FOUND PINK · REACTOR    0:24  |
| [cold 15 s] [1 job spoiled] [3 ha] |   facts, tap for details
+-----------------+------------------+
| (face) Gold  ?! | (face) Mint   ?! |   red string runs between the cards
| Reactor + Mint  | Cargo, alone     |   the alibi stays on the card
| heat ###        | heat #  voted    |
+-----------------+------------------+
| ... two columns, up to five rows,  |   landscape: five columns, two rows
|     dead players grey and small    |
+------------------------------------+
| Mint > Gold: "Liar!"               |   last two claims, big, with faces
+------------------------------------+
| (ACCUSE)  (DEFEND)  (ASK)   (SKIP) |
|          (( VOTE GOLD ))           |   second tap confirms
+------------------------------------+
```

Behind the cards: the 3D table with everybody sitting around it, pointing, shrugging and sweating.

### 6.4 Lobby, ghost, results

```
Lobby: you are IN the Dock             Results
+------------------------------------+ +------------------------------------+
| UNDERTOW              4 here + 4 b | | CREW ESCAPED              +142 (o) |
|                                    | | 3D: the sub at the surface, winners|
|  world with ball, wardrobe mirror, | | dance on it, Lurkers in a bucket   |
|  chalk board with tonight's scores | +------------------------------------+
|                                    | | TRUTH TAPE 1/3                     |
| [Deep Trouble v] [Reef v] [Medium] | | [map with 2 dots] Gold said:       |
| [Bots: fill to 8]  [More options]  | | "Med bay, alone."      LIE         |
| (shield) Ana's device runs the lab | | Gold was in the tunnel under Cargo |
|                                    | +------------------------------------+
| (stick)              ((  START  )) | | Biggest Liar  Best Dead  Balloon   |
+------------------------------------+ | Tonight: 1 Ana 412  2 Bo 390 ...   |
Guests see "Ana picks the lab" and a   | Next tide: [card] [card] [card]    |
READY button. Solo adds the button     | (Lobby)        (( READY 4/6 0:14 ))|
PLAY WITH FRIENDS (game.openRoom).     +------------------------------------+

Ghost: world without darkness, thin aqua frame, top line "GHOST · 7/12 plankton",
names and roles over every head, buttons DASH and COMMENT, haunt meter on the right edge.
```

### 6.5 Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk | WASD or arrows, or click a place | Left thumb, or tap a place |
| Big button | E or Space | Right thumb |
| Kill | Q | Big red button |
| Report | R | Yellow button |
| Kit | C | Kit button |
| Sabotage | X, then 1 to 6 | SABO, slide, release |
| Tunnel | F, then arrows or click a hatch | Big button, then tap a hatch |
| Map | M or Tab | Tap the map |
| Emotes | V, then 1 to 8 | Emote button, slide |
| Walk to a room | Click it on the map | Tap it on the map |
| Dash in the finale | Shift | Double tap the stick side |
| Close | Escape | x, or tap outside |

Gamepad: left stick, A big button, X kill, B report, Y kit, LB sabotage, RB emotes, Start map. Meetings and jobs work with one thumb. Losing focus releases the stick, as today.

## 7. Look, sound, juice

### 7.1 Direction

**The key art becomes the game.** `art/chase.png` shows the target: glossy chibi axolotls with navy ink lines, wet reflecting floor, sun shafts, coral behind glass, one red lamp in the dark. Real 3D with three.js, a three-step cel ramp, inked outlines and painted textures. Not realistic, not flat.

**Camera.** Perspective, 30 degree lens, looking down at 55 degrees, north is always up. **The whole 13 m wide sight circle of the crew always fits between the insets, in every format.** Nobody sees less because of the way they hold their phone (today portrait hides half of it sideways). On a 390 px wide phone that is 30 px per metre, so an axolotl is about 57 px wide and 50 px tall. On desktop it is nearly twice as big. The camera leads by 0.6 m in walking direction and never zooms with speed. North and side walls are 2.6 m high, front walls 0.5 m, so no one is ever hidden behind a wall. Meetings: a 1 s dolly to the table. Tunnels: the camera drops under the floor grate, dark pipes, light slits, feet walking above.

### 7.2 Light by tide

| | Tide 1, noon | Tide 2, dusk | Tide 3, red water |
|---|---|---|---|
| Key light | `#d9fbff` with strong sun shafts | `#b79bff`, long shadows | `#ff6a5c` emergency lamps, slow pulse |
| Ambient | `#1f7fa6` | `#3b3384` | `#0d2446` |
| Sea outside | `#0f86b5` to `#06395f` | `#3a2f8f` to `#120f3d` | `#0a1d3a` to `#02060f` |
| Accents | Coral `#ff8f6b` | Warm lamps `#ffb45c` | Glowing plankton `#39ffd0` |
| Caustics on floor and bodies | 100% | 55% | 20%, plus ripples and reflections in ankle-deep water |

Black Trench replaces noon with orange work lamps `#ff9d3c` on near black `#04101f`. Everyone can tell the tide from a single screenshot.

### 7.3 World

- **Floor:** wet panels with a cheap fake reflection of lamps and windows, caustics projected in world space, hazard stripes at doors, room name painted on the floor.
- **Outside:** `art/reef.png` far below with parallax, instanced fish schools, two mantas whose shadow glides over floor and players every 40 s, bubbles, drifting plankton in three depth layers.
- **Rooms:** each has one landmark, one accent colour, one moving thing (Inky follows the nearest player with his eyes) and one sound. The nine machines of `art/equipment.png` are rebuilt as models in the same candy style.
- **Flooding:** door slams, water shoots in behind the glass, lamps pop one after another, furniture floats up. The wing stays visible as a dark aquarium with a lost rubber duck in it.
- **Sight.** The world outside your view stays visible at 28% brightness and 35% colour with a soft 0.6 m edge, so the map stays readable. Players and bodies there are not drawn, because the client does not have them. In Blackout and Blackwater the mask is the lamp cone with dust in the beam.

### 7.4 The axolotl

- 1.7 m tall, head is 55% of the body, six feathery gills, navy suit, yellow belt and boots, tail. About 2,600 triangles, 14 bones, one texture. Gills and tail move by spring simulation, so every stop and turn has follow-through.
- Face = one atlas with 12 expressions: neutral, happy, laughing, scared, screaming, suspicious, shocked, sleepy, crying, angry, smug, knocked out. Eyes follow the nearest player. Blink every 3 to 6 s.
- **Expression is readable game information:** scared after seeing a body (2 s), smug never appears by itself, because that would give Lurkers away.
- Ten colours. Each has its own symbol on name tag, boots and vote pearl, so nobody needs to see colours:

| Pink heart | Mint drop | Gold star | Violet moon | Red flame | Lime leaf | Blue wave | Pearl ring | Cocoa paw | Onyx bolt |
|---|---|---|---|---|---|---|---|---|---|
| `#ff70a9` | `#24e6ce` | `#ffc72f` | `#a480ff` | `#ff6148` | `#70de47` | `#56acff` | `#f4f3fc` | `#a56a4b` | `#3a4766` |

**Animations:** idle with breathing gills · waddle · panic run, arms up · skid stop · work standing · work kneeling · crank · carry with a partner · push door · hold valve · enter hatch, pop out · lunge · five kill styles · fall over · ghost swim · inflate, waddle round, balloon flight · slapped by the Kraken · blinded · sit at the table · point · shrug · bang on the table · wave from the tube · eight emotes · four victory dances.

### 7.5 Kills and exits

| Kill style (cosmetic) | Close-up for the victim, 1.4 s | | Exit scene | |
|---|---|---|---|---|
| Boot (default) | A huge yellow boot fills the frame | | Torpedo tube (Reef) | Face squashed on the glass, a wave, whoosh, a whale swallows them and spits out the boots |
| Bubble Wrap | Sealed in a bubble, floats up, pop | | Giant clam (Reef, 1 in 4) | Sits down on it by mistake. Snap |
| Plunger | Pulled out of the picture backwards | | Crane (Trench) | Lowered into the moonpool, still arguing |
| Falling Anchor | Looks up, shadow grows, clang | | Something with teeth (Trench, 1 in 4) | A nice little light in the dark. It is not a lamp |
| Swordfish | Carried off sideways, waving | | Nobody leaves | The tube coughs up a rubber duck |

Before the exit the player has 3 s for **last words** (three chips: "I told you so" · "It was Mint!" · "Worth it"). The verdict is typed letter by letter over a drum roll: "Mint was . . . crew."

### 7.6 Budget

| | Phone | Desktop |
|---|---|---|
| Draw calls / triangles | 110 / 120k | 200 / 350k |
| Shadows | One 1024 map for characters, blobs on Low | 2048, soft |
| Particles | 350 | 1,200 |
| Full-screen passes | None. Vignette and grade in material and CSS | Bloom at half resolution, grade |
| Target | Stable 60, never under 45 in a ten-player meeting | 60 |

Rooms are merged into one mesh per room and material. Rooms outside the screen are culled.

### 7.7 Music

Same key (D minor) and tempo family, so stems can be layered and switched without a cut.

| Cue | Feel | BPM |
|---|---|---|
| Lobby | Lazy marimba, bubbles, upright bass | 92 |
| Tide 1 / 2 / 3 | One track in three layers: glassy plucks, then pulse bass, then low strings and heartbeat | 84 |
| Danger | Siren in rhythm, replaces the top layer | 126 |
| Meeting | Finger snaps, muted bass, clock | 100 |
| Reveal | Drum roll, stops dead | |
| Run | Full drums, brass stabs, everybody runs | 144 |
| Blackwater | No music, only breath and hull creaks. Drums when the Hunter sees you | |
| Odd Fish | Sneaky bassoon, stops completely on the whistle | 96 |
| Wins | Crew fanfare · Lurker tango · Clownfish circus | |

**Sound effects:** footsteps dry and wet · hatch clank in, out · door slam, door groan · job start, step, fail, finish (one finish per job) · charge step · kit ready · sonar ping · shield on, pop · flash whine · dart, swelling creak, burp, balloon flight · ink puff · slurp of the Mimic · drag squeak · honk · body found sting · kill thump for each style · Kraken crash, slap, whimper · valve squeal, water jet · symbol names spoken as five tiny voices · tide siren, water rush · statement pop, red string twang, spotlight, vote drop, pearl clack · tube load, whoosh, whale gulp, rubber duck · pod open, board, launch rumble · emote squeaks in ten pitches, one per colour · ghost chimes · pearls counting · crown.
Important sounds also show as a small word bubble at their place ("clank", "honk"), for muted phones.

### 7.8 Juice list

| Event | Picture | Sound | Camera |
|---|---|---|---|
| Every press | Button dips 6%, ripple | Soft tick | |
| Job step | Panel part squashes, 6 to 10 sparkles | Next note of a scale | |
| Job finished | Machine lights up, ring bursts, "+1" flies to the bar | Chord of that job | 1.5% zoom in |
| Buddy job finished | High five, cyan shock ring | Two-note clap | Short 2% zoom |
| Charge step | Bar fills with a wobble, sub lamp blinks | Rising hum | |
| Kill (killer) | 90 ms stop, ink burst, boots spin on the floor | Dull thump, all else ducks for 0.4 s | Kick 0.15 m |
| Kill (victim) | Close-up scene, colours invert for 2 frames | Style sound | Own scene |
| Body in sight | Gills shoot up, eyes wide | Violin scratch | 4% zoom towards the body |
| Shield pops | Glass bubble shards, both thrown back 1 m | Loud pop | Shake 0.2 s |
| Balloon victim saved | Flies around, bounces three times | Long raspberry | Follows for 0.5 s |
| Hatch | Lid spins up, drops, puddle | Clank with echo | |
| Kraken arrives | Glass cracks, 60 splinters, water | Crash, bass drop | Shake 0.5 s |
| Slap | Victim spins, stars, one boot comes off | Wet slap | 80 ms stop |
| Tide siren | All lamps turn, water line crosses the screen | Horn, rush | Slow tilt |
| Red string | String snaps tight, both cards shake | Twang, record scratch | |
| Spotlight | Room dark, one cone, sweat drops | Low drum | 6% zoom |
| Vote revealed | Pearl drops, card dents | Clack, each one higher | |
| Exit | Bubble trail, silhouette against the sea | Whoosh, silence, verdict | Follows, then lets go |
| Masks off | Everything red for 0.3 s, eyes glow, wakes behind Lurkers | Scream chord, drums | 10% wider |
| Aboard | Hatch slams, thumb at the window | Clunk, cheer | |
| Win | 200 confetti pearls, dance | Cue | Slow orbit |

**Comfort:** shake and flash sliders. "Less flashing" turns the Spark flash into a soft grey and removes all inversions. Fast red pulses stay under 2 per second.

## 8. Online behaviour

### 8.1 One conductor, two places

The rules stay one pure module: seats in, commands in, ticks, one private view per seat out. Bots live inside it.

| | Host room (default) | Refereed room |
|---|---|---|
| Runs in | The host's browser | The operator's room worker, `referee.mjs` |
| Chosen when | always, unless | `game.snapshot.rulesOnly` is true. Without a referee, `@rules` answers `rules_unavailable` |
| Who can cheat | Only the host, by inspecting their own browser | Nobody |
| Room chat | Open. The game asks for silence during tides and shows "Ghosts: no spoilers" after a death | Enforced: silent during tides, ghosts in their own channel, as today |
| Lobby shows | "Ana's device runs the lab. Play with people you trust." | "Refereed lab" |

### 8.2 Private views inside the free room budget

Private messages exist only as reliable events, and the host has 20 of those per second for everybody (burst 2). With nine guests that is about two position updates per second each, too slow. Motion messages are fast, but go to everybody. **Solution: sealed views.**

- On join, on every reconnect and at the start of each round the host sends each seat fresh random keys (32 bytes, one per direction) in one private event. A key never sees the same frame number twice.
- 12 times per second the host sends **one** motion message. It contains one section per seat, encrypted with that seat's key (ChaCha20, a frame number that only grows as nonce, 2 byte check). A section holds only what this player may see: own state, visible players, visible bodies, cooldowns, target, sonar counts.
- All sections of a frame are padded to the same length, so the size does not betray how many people someone sees.
- Guest input travels the same way in the other direction: direction, aim and buttons, sealed, 10 per second while something changes, 2 per second otherwise.

| Traffic, ten seats, free room | Use | Limit |
|---|---|---|
| Motion messages | 12 host + 9 x 10 guests = 102 per second | 120 |
| Size of a host frame | Worst case 9 x 80 bytes = 720, about 1,000 characters as text. Typical 450 | 2,048 |
| Host events (roles, kits, results, meeting state) | Paced queue at 16 per second, broadcast whatever is public | 20 |
| Guest events (use, kill, claim, vote) | Up to 4 per second | 20 |

Bytes per section: own state and timers 8, each visible player 5 (id and pose, 2 x 12 bit position, facing and face), each body 4, sonar 5, check 2. Dealing ten roles takes 0.6 s and hides behind the flip of the role card.

**Mapping to `shared/net.js`:** `snapshot` returns the sealed sections as one string (its limit is 1,700 bytes), `privateView` carries keys, role card and own jobs, `shared` the public state (phase, tide, meeting, claims), `input` the sealed input string, `privateReplies: true`, `snapshotHz: 12`, `inputHz: 10`, `handover` the full state for a new host. The code map measured the same idea on its own: 7 seats with 12 actors each fit in 1,101 bytes, sealing takes 0.07 ms.

In solo the same code runs without encryption. In a refereed room views are sent directly by the worker and inputs go to `@rules` on change, at most 8 per second.

### 8.3 Checkpoint

`game.save` is readable by the whole room. It has an open part (phase, map, mode, card, options, roster, looks, tonight's scores) and a sealed part (roles, positions, jobs, cooldowns, claims, room log). Together about 4 KB. Written at every phase change and every 5 s of free play. The host keeps the key for the sealed part in `game.storage`.

### 8.4 Situations

| Situation | Player sees | Rule |
|---|---|---|
| Join in the lobby | Plops out of the airlock | Free colour, own look |
| Join during a round, a living bot exists | "You take over Noodle" and the role card | Takes body, role, jobs, memory notes and colour of the bot. Playing after 5 s |
| Join during a round, no living bot | A stowaway ghost with Plankton Rush, no roles shown | In the next round |
| Leave | The key pops out of the back: "Ana is a wind-up now" | A bot continues with the same role after 3 s. The round is never cancelled |
| Reconnect | Own body back, if it lives | New key, full view, private notes within 1 s |
| No input for 30 / 45 s | Snoring bubble / a bot takes over | The first touch takes control back. No vote counts as "did not vote" |
| Host drops or reloads (`host-away`) | World frozen in ice blue: "Waiting for Ana 0:52", counted from `hostReturnAt`. Emotes still work locally | ONVO keeps the room up to 60 s for the same person. Nobody replaces them. Back in time: restore from checkpoint and stored key, new seat keys, 3 s countdown, the round goes on |
| Host presses ONVO's **Make host** | "Bo runs the lab now", 2 s pause | The only way a host changes. `net.js` hands the exact state, roles included, to the new host, who deals new seat keys. If that fails, the round is a draw, scores stay, back to the lobby |
| Host stays away (`leaveReason: 'host_timeout'`) | "Ana's lab has closed." Tonight's board, then two buttons: **Open a new lab** (`game.openRoom()`) and **Play with bots** | Everyone is back in solo. The open round is lost, because nobody else has the secrets. Pearls are stored after every round, so earlier rounds are safe |
| A host wants to leave politely | Lobby and pause menu show the host: "Leaving? Make someone else host first, or the lab closes" | |
| Everybody else leaves | Round continues with bots | |

### 8.5 By group size

| People | What they get |
|---|---|
| 1 | Deep Trouble with 7 bots. Practice lets you choose your side. The world pauses in menus. PLAY WITH FRIENDS is always visible |
| 2 | Odd Fish, first to 3. Or Deep Trouble with 6 bots, or Blackwater with 4 |
| 3 to 5 | Deep Trouble, bots fill to 8. Without bots one wing starts flooded |
| 6 to 10 | Deep Trouble without bots by default |
| Uneven | There are no teams to balance in Deep Trouble. Odd Fish and Blackwater scale by the tables in 3.1 |
| Full room | Ten people are the limit. Two Lurkers, one Drifter, all ten rooms in Tide 1 |

Manifest: capacity 10, `min_players` 1 (a host alone may start with bots), guests allowed, format `html`.

### 8.6 Voice and chat

The game never needs them. With voice, the room decides between "Talk in meetings" (default, shown as a crossed-out microphone during tides) and "Always talk". If ONVO reports a `voiceRange`, the game passes positions of visible players only.

## 9. Scoring, awards, progression

### 9.1 Pearls

| Crew | | Lurker | | Drifter and ghosts | |
|---|---|---|---|---|---|
| Solo job | 10 | Kill | 20 | Clownfish voted out | 100 |
| Clean buddy job | 20 | Survived the meeting after a kill | 15 | Each vote for the Clownfish | 5 |
| Vote for a Lurker | 10 | Innocent voted out | 25 | Barnacle wins | 70 |
| ...who then leaves | +20 | Buddy job, then killed that buddy in the same tide | 30 | Plankton, up to 20 per tide | 1 |
| Sabotage fixed, victim burped | 20 | Critical sabotage causes a split and a kill | 10 | Correct bet | 10 |
| Report | 15 | | | Haunt | 5 |
| Out alive in a run | 25 | | | | |
| Win | 50 | Win | 60 | | |

A typical round brings 90 to 160. In Odd Fish a round won is 30, in Blackwater getting out is 40, a catch 15.

### 9.2 Truth Tape

The host logs each player's room every 2 s, all claims, all votes, all time spent alone with somebody. After the round it scores moments and shows the best three (3 s each, tap to skip).

| Stamp | Line | Score |
|---|---|---|
| LIE | `{A} said: "{claim}". {A} was {truth}.` | 5, +1 for each vote it turned away |
| WRONG FISH | `{A} swore it was {B}. {B} was crew.` | 4, +2 if B left |
| SO CLOSE | `{A} was alone with {Lurker} for 38 seconds.` | 3 from 20 s |
| COLLEAGUE | `{Lurker} did 3 clean buddy jobs. Very nice. Very evil.` | 3 |
| COLD | `{Lurker} reported their own kill.` | 4 |
| TRUE STORY | `{A} told the truth. {n} people voted for them.` | 4 |
| BLIND SPOT | `{A} walked past {B}'s body. Twice.` | 3 |
| BALLOON | `{A} inflated for 9 seconds next to {B}. {B} was sorting fish.` | 5 |

### 9.3 Awards

Three per round, at most one per person, at least one for the losing side.

| Award | For |
|---|---|
| Biggest Liar | Most false claims nobody contradicted |
| Sherlock Gills | First correct accusation that led to an exit |
| Innocent Bystander | Voted out as crew |
| Professional Victim | First to go, two rounds running |
| Employee of the Month | Most jobs |
| Best Dead | Most plankton |
| Human Shield | Saved someone with a bubble or a burp |
| Tunnel Rat | Most hatches |
| Sheep | Always voted with the majority and was always wrong |
| Wrong Door | Most time spent pushing doors |
| Slap Magnet | Most hits from the Kraken |
| Cold Blood | Killed a buddy within 5 s of the high five |
| Balloon Animal | Inflated and lived |
| Last One Out | Boarded in the final 2 s |

**Tonight's board** adds up the pearls of the session. The leader wears the crown crab.

### 9.4 Levels and looks

Level n to n+1 costs 120 + 20 x n pearls. Level 20 takes about 50 rounds. Everything is cosmetic and nothing is sold.

| Level | Unlock | Level | Unlock |
|---|---|---|---|
| 1 | Hard hat, yellow boots, all colours | 11 | Striped boots |
| 2 | Party hat | 12 | Kill style: Plunger |
| 3 | Red boots | 13 | Rubber duck on the head |
| 4 | Kill style: Bubble Wrap | 14 | Lace gills |
| 5 | Snorkel | 15 | Pet: puffer fish |
| 6 | Curly gills | 16 | Kill style: Falling Anchor |
| 7 | Traffic cone | 17 | Captain's hat |
| 8 | Dance: The Worm | 18 | Dance: Moon Wiggle |
| 9 | Fish bowl helmet | 19 | Disco boots |
| 10 | Pet: shrimp | 20 | Golden gills, title "Old Salt" |

Earned by deeds: clown nose (win as Clownfish) · halo (100 plankton in total) · monocle (5 correct first accusations) · tin key (win against Hard bots) · **wet sock** (first victim five times, for consolation) · swordfish style (three stars in every night) · veteran goggles (old `undertow` record with at least one round).

**Storage:** one document `undertow2`, under 4 KB: level, pearls, owned, worn, counters, seen hints, settings. On a conflict take the higher number and the union of owned items. Read the old `undertow` document once for the goggles. Looks are sent to the host as ids from a table and checked there. Wardrobe = the mirror in the Dock.

## 10. Build order

### 10.1 Host options (defaults in bold)

Mode · Map: **Vote**, Reef Lab, Black Trench · Spice: Mild, **Medium**, Wild · Bots: Off, **fill to 8** (Off from 6 people), fill to 10 · Bot level: Easy, **Normal**, Hard · Tides: Short x0.75, **Normal**, Long x1.25 · Floor time: Short, **Normal**, Long · Votes: **with names**, anonymous · Reveal: **Side**, Full role, Nothing · Tide Cards: **On**, Off · Lurkers: **Auto**, 1, 2, 3.

### 10.2 Priorities

1. **First playable:** Deep Trouble on Reef Lab with movement, sight, 12 jobs, two buddy jobs, four sabotages, seven kits (Deckhand, Medic, Plumber, Stalker, Inkjet, Puffer, Clownfish), tides, meeting with claims and red strings, Launch, Last Swim, Last Breath, Plankton Rush, bots, results with Truth Tape, all of section 8.
2. **Release:** Odd Fish, Black Trench, Blackwater, the other P2 kits, jobs and sabotages, six Tide Cards, haunts, levels and looks.
3. **Extra:** Night Shift, P3 cards and kits, pets, second exit scenes.

**Cut in this order when time runs out:** Night Shift · Hermit, Captain · P3 cards · Reverse Flow · ghost bets · pets · Make the Beds, Drill the Core · Static · Coroner, Janitor · Blackwater Remoras (caught players become ghosts). **Never cut:** tides, buddy jobs with spoiling, statements with red strings, the runs, Truth Tape, bots, sealed views, Odd Fish.

### 10.3 Keep from today's code

`conductor()` with update, command, tick, snapshot, checkpoint and restore · corner-graph path finding and sight lines from `deck.js` · prediction and time-buffered interpolation from `motion.js` · channel permissions in `referee.mjs` · validation of every puzzle answer · tap to walk, "Go to task" and room shortcuts · colours, names, HUD tokens, artwork.

### 10.4 It is done when

1. A guest on a phone kicks the puffer ball 15 s after opening the link, and finishes a first job within 60 s.
2. One person with seven bots gets a full round with a kill, a report, a meeting in which bots answer, and a finale. No dead time over 10 s.
3. Two browsers finish a first-to-3 Odd Fish match with swapped sides and a rematch.
4. Ten seats in a fake free room stay under 120 motion messages and 160 events per second, and no host frame exceeds 2,048 bytes.
5. A test decrypts all frames with one guest's key and finds no player outside that guest's sight, no foreign role and no foreign job.
6. The same scripted round gives the same result in host mode and in the referee.
7. A guest who leaves mid-round becomes a bot, returns and gets the body back. The host reloads and the round continues. A handover works during a meeting.
8. 200 bot rounds per lobby size keep the crew between 45 and 60%, with every ending from 2.8 seen at least once.
9. A meeting works from start to exit with chat and voice switched off, on a 390 x 844 screen, with one thumb.
10. Screenshots of Tide 1, 2 and 3 are recognisable by light alone, and all names and markers are readable at phone size.
