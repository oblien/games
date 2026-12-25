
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
