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
