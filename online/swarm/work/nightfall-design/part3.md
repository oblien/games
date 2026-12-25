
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
