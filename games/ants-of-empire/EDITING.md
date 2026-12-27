# Editing Ants of Empire

Where things live in the code, and what has to change to publish on ONVO.

Line numbers match the files as of 25 December 2026. They move as soon as you edit, so search for the function name if a line looks wrong.

## Run it

```powershell
node tools/play.mjs ants-of-empire
```

Edit a file, then reload the page. There is no build step.

## Test it

Fast checks of the rules, battles of four, teams, the fence, the wasps, walking, saving, playing with friends and the Arabic texts, no browser needed:

```powershell
node --test games/ants-of-empire/tests/rules.test.mjs games/ants-of-empire/tests/arabic.test.mjs games/ants-of-empire/tests/fence.test.mjs games/ants-of-empire/tests/fly.test.mjs games/ants-of-empire/tests/walk.test.mjs games/ants-of-empire/tests/four.test.mjs games/ants-of-empire/tests/teams.test.mjs games/ants-of-empire/tests/save.test.mjs games/ants-of-empire/tests/online.test.mjs games/ants-of-empire/tests/online-line.test.mjs games/ants-of-empire/tests/online-rooms.test.mjs games/ants-of-empire/tests/online-hosts.test.mjs
```

The project's own check opens all three maps in Chrome:

```powershell
node tools/play.mjs --test ants-of-empire
```

It can fail with a timeout when the laptop is busy. Run it again alone before you treat that as a bug.

`node tools/play.mjs --verify` compares files with the original copy. It lists every file changed or added here. That is expected.

## The files

| File | What it holds |
| --- | --- |
| `assets/difficulty.js` | **How hard the enemy is.** The easiest file to change. Every number has a comment |
| `assets/arabic.js` | **All Arabic texts** |
| `assets/field.js` | **How many colonies, how big the map is, and the maps for four colonies** |
| `assets/rules.js` | **All game rules**: units, buildings, economy, fighting, enemy AI, maps |
| `assets/fence.js` | **The fence and its gate**: the suggested line, drawing your own, price, repair, levels, how enemies break in, and the rival's own fence |
| `assets/fly.js` | **The wasps**: who can hit them, the limit, and where the rival sends its own |
| `assets/march.js` | How an army lines up, walks in step and stops to fight |
| `assets/speed.js` | Automatic picture quality and faster shadows |
| `assets/save.js` | **Saving**: in the browser on an ordinary page, in the player's ONVO storage inside ONVO |
| `assets/online.js` | **One battle on several devices**: orders, turns, comparing, copies |
| `assets/room.js` | **The room on ONVO**: who plays which colony, the host, sending and receiving |
| `assets/lobby.js` | The pages of the room, and the line that tells why everybody waits |
| `assets/phone.js` | **The battle screen on a phone**: the four big buttons, their sheets, the panel of what is selected, the first lessons and the ideas |
| `assets/phone.css` | Styles for that screen, and for the teams on the page of the room |
| `assets/screen.js` | Decides what counts as a phone (`onPhone`) |
| `assets/exact.js` | Sine, cosine and distance with the same digits in every browser |
| `assets/files.js` | Finds the real address of a picture inside ONVO |
| `assets/stage.js` | Hands the battle screen over to the menu |
| `assets/additions.css` | Styles for the new buttons, prices, phones and Arabic |
| `assets/index-Cm8bdb08.js` | Menus, settings, tutorial, saves, audio, English and French texts |
| `assets/game-DLOMsln0.js` | 3D models, forest, camera, drawing, HUD, mouse, touch and keyboard |
| `assets/index-DhBCVCUz.css` | Original menu and HUD styling, phone layouts |
| `assets/game-CGEu8UjL.css` | Upgrade button styling |
| `assets/three-WgRMfEk8.js` | Three.js engine. Leave it alone |
| `tests/` | The checks above. Not part of the game |
| `onvo/` | Makes the upload folder and tries it in a copy of ONVO's frame. Not part of the game |

All files down to `additions.css` are new and written with readable names, except `rules.js`, which was moved out of the index file and keeps its short names. The other files are a published build, so most names there are one or two letters:

| Meaning | In `rules` | In `game` |
| --- | --- | --- |
| Run a player command | `Cn` (`command`) | `Qe` |
| Advance the simulation | `Tn` (`advance`) | `Ze` |
| Stats of a unit, building or research | `w` (`info`) | `Ae` |
| Same, with translated name and text | `Oe` in `index` | `y0` |
| Building stats by level | `z` (`buildingStats`) | `nt` |
| Is a unit / building / resource | `A` / `H` / `we` | `m0` / `h0` / `D0` |
| Why I cannot build here | `An` (`whyNotBuild`) | `Dt` |
| Text in the chosen language | `l(en, fr)` in `index` | `y(en, fr)` |
| Play a sound | `ke` in `index` | `$0` |
| Settings | `I` in `index` | `ft` |

The long names in brackets are the readable ones exported at the end of `rules.js`.

## Common changes

| I want to… | Change |
| --- | --- |
| Make the enemy easier or harder | `levels` in `assets/difficulty.js`: `first` attack time, `period` between attacks, `growth`, army size, `power`, `fence` for the rival's fence, and `wasps` for how many it keeps (0 for none). A saved battle keeps the attack time it started with |
| Change the price or strength of the fence | `fence` and `gate` in `assets/rules.js`, inside `Gr` (line 350). `cost` and `time` are for one section. Health per level is `strength` (line 316), upgrade prices are `fence` and `gate` in `_e` (line 306) |
| Change the price or strength of the wasp | `wasp` in `assets/rules.js`, line 406: `cost`, `time`, `hp`, `damage`. Its speed is in `Or`, the time between stings in `Ur` |
| Change how many wasps a colony may have | `LIMIT` in `assets/fly.js`, and the number in its texts (`rules.js`, `index`, `arabic.js`) |
| Change how the wasp looks or sounds | `waspModel` in the game file (line 559), then a new `art/wasp.webp`. The sound is `buzz` in the index file (line 434), made without an audio file |
| Change how far enemies walk around a fence | `DETOUR` at the top of `assets/fence.js` |
| Change how the fence looks | `fenceModel` and `gateModel` in the game file, then make new `art/fence.webp`, `art/gate.webp` and `art/tiers-fence.webp` |
| Change an Arabic sentence | The right-hand side in `assets/arabic.js`. Keep tags such as `<b>` |
| Add a new text | `l('English', 'French')` or `y('English', 'French')`, then the Arabic in `arabic.js`. The Arabic test names any missing text |
| Change the space needed around buildings | `spacing` in `assets/rules.js`, line 967. The green ground follows it |
| Change how close ants pass next to a building when they have no other way | `SLIM` in `assets/rules.js`, line 119 |
| Change what a mouse button does when you drag | `bind` in the game file, `pointermove` at line 7681. Left moves the map, right draws the selection box. While you place a fence, left draws the fence and right moves the map |
| Move a tree or a resource on the big maps | `everywhere`, `special`, `closest` and `further` in `assets/field.js`. Only your quarter is written down, the others are turned copies. Then make a new `art/radar-1-4.webp` (or 2, 3) |
| Change the most ants a colony may have | `limit` in `assets/field.js`: 84 with two colonies, 60 with four. Also the numbers in the texts |
| Change the colours or names of the colonies | `COLOURS` in `assets/field.js`, `creature.x==` in the game file for the bodies, `colonyName` and `nestName` in the game file, `called` in `rules.js` |
| Change whom a rival attacks | `chooseFoe` in `assets/rules.js` |
| Change who is on your side | `PAIRS` in `assets/field.js`, and the texts that name the white colony |
| Change how ants line up | `assets/march.js` |
| Change the page of the room | `lobby` in `assets/lobby.js`, styles at the end of `assets/additions.css`, the teams at the end of `assets/phone.css` |
| Change the battle screen on a phone | `assets/phone.js` and `assets/phone.css`. See "The battle on a phone" |
| Change the ideas for the next step | `idea` in `assets/phone.js`: a list of condition, button, sentence. The first that fits is shown |
| Change how long the others wait for a slow device | 45000 in `begin` in `assets/online.js` |

## Rules: `assets/rules.js`

| Part | Line |
| --- | --- |
| Building upgrade costs | 298 (`_e`) |
| Building health, training speed, income, tower damage | 314 (`Fr`) |
| Unit speed, time between attacks | 339, 340 (`Or`, `Ur`) |
| **Units and buildings**: cost, health, damage, range, time | 350 (`Gr`) |
| What each building can train | 590 (`Wr`) |
| **Maps** | above 705 (`en` mirrors one half to the other). The maps for four are in `field.js` |
| Starting resources, starting units | 819 (`bt`), 835 (`tn`) |
| Where building is allowed | 938 (`st`), 969 (`nearestSpot`) |
| Player commands | 1094 (`Cn`) |
| Movement and path finding | 1157 (`xe`), 172 (`Nr`) |
| Economy, regrowth, training queues | 1284 (`sn`), 1336 (`ln`), 1403 (`un`) |
| **Hit back or ignore** | 1439 (`hitBack`) |
| Fighting: damage, targets, one strike | 1480 (`vt`), 1552 (`Vt`), 1580 (`strike`) |
| What a unit does each step | 1611 (`dn`) |
| **A colony falls, who wins** | 1528 (`fall`) |
| Ants push each other apart | 1236 (`on`) |
| Sun Relic | 1659 (`fn`) |
| Enemy AI decisions | 1683 (`mn`), 1712 (`chooseFoe`), 1761 (`pn`) |
| Main step, 20 times per second | 1917 (`hn`), 1942 (`Tn`) |

An ant with the order `move` ignores hits until it arrives. With any other order, or none, it hits back. A resting fighter returns to its place after the fight.

## The fence

A fence is a chain of short sections, each a building of its own (`fence` or `gate`). Trees, rocks and ponds on the line close it too, so they cost nothing.

- Your ants walk through your gates. For the enemy a gate is a wall.
- An enemy walks around a fence when that costs at most 12 steps more. Otherwise it breaks the section in its way.
- Unfinished sections stop nobody.
- `fence` in `state.sides` remembers where sections stood, so Fence or Repair rebuilds the broken ones.
- The whole fence is upgraded together, to level 2 in Age II and level 3 in Age III. It stands during the work. A section that was broken comes back at its level for its full price.
- Repairs cost leaves, by missing health.
- Resting fighters do not run out through the gate. Spitters and towers shoot over the fence, soldiers wait for the hole (`holdPoint`). An ant that is hit itself still hits back.
- The rival builds the same fence around its nest (`rivalFence`), repairs it when your army is away and upgrades it up to `fence.level` in `difficulty.js`. It keeps its road to the gate free (`blocksRoad`).

| For one section | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| Fence, health | 230 | 450 | 850 |
| Gate, health | 300 | 560 | 1000 |
| Fence, price | 9 leaves | 7 leaves, 4 amber | 10 leaves, 8 amber |
| Gate, price | 20 leaves | 14 leaves, 8 amber | 20 leaves, 16 amber |

14 attackers need about 4, 10 and 20 seconds to break in, against 10 defenders and a tower (measured on maps 1 and 2).

## Battles of four colonies

The New battle screen offers two colonies on a map of 100 x 100 steps, or four on 160 x 160. With four you choose between two against two and all against all. A colony without its nest is out: its ants and buildings disappear and its relic is free again. All against all, the last nest wins and the battle ends when yours falls.

- `state.sides` holds one entry per colony. Alone you are number 0, with friends you can be any of them: `ME` in `field.js`. A side with `ai` is played by the computer, a side without it by a person.
- Free things (resources, the relic nobody holds) have the team `WILD`, which is -1.
- Every colony has the same land. `field.js` writes down one quarter, and `placeFor(state, team, place)` turns it for the others.
- Each rival has its own clock and its own target. `chooseFoe` prefers close and weak colonies, and spreads the rivals so they do not all come to you. The first attack on you still comes at 2:30 on Easy and Normal.
- The forest is made for one quarter and drawn four times (`fo` in the game file). So the big map uses less memory than the small one: 26 MB of plants instead of 46.
- The New battle button stores 2 (you against one), 22 (two against two) or 4 (all against all) in `aoe.players`.
- Path finding is shared over several steps when many ants need a new way at once (`ENOUGH` in `rules.js`).

Measured on this laptop with scripted battles. No real phone was used:

| | Before | Now |
| --- | ---: | ---: |
| One step of the rules, two colonies, mean | 4.2 ms | 0.8 ms |
| One step of the rules, four colonies, mean | 11 ms | 0.6 to 0.9 ms |
| Longest step in a battle of four, after loading | over 250 ms | 48 ms |
| The same scripted player wins on Normal | 4:35 against one | 5:50 to 9:20 against three |

### Two against two

You and the white colony in the south fight red and violet in the north. Who is with whom is one number per side, `party` in `state.sides`. `PAIRS` in `field.js` is `[0, 1, 1, 0]`. `createBattle(map, difficulty, 4, parties)` takes any other split, such as one against three. Without `party` everyone is alone.

- Ask `friends(state, a, b)`, `allies(state, team)` or `rivals(state, team)` in `field.js`. Never compare `team` numbers to find an enemy.
- Friends do not fight each other, walk through each other's gates, see what the other sees, and both get the amber of the Sun Relic.
- When your nest falls you watch your ally, and you can still win together. The battle ends when both nests of a side are gone.
- The bot next to you sends help when three or more enemies stand at your nest, and goes home afterwards (`helpFriend`). When your army stands at an enemy nest it brings its next attack forward and goes there too (`fightOfFriend`).
- Red and violet help each other as well: `help` in `difficulty.js`. Nobody helps on Easy, except your ally.
- The ally has the strength of the chosen difficulty, so it is strong on Brutal.

Scripted battles, with a player who builds and attacks steadily:

| Difficulty | Two against two | All against all |
| --- | --- | --- |
| Normal | Won after 6:20 | Won after 5:50 to 9:20 |
| Hard | Won after 12:45 | Won after 9:10 to 18:15 |
| Brutal | Won after 12:30, with much help from the ally | Lost after 7:25 |

## The battle on a phone

A phone gets a screen of its own (`PhoneHud` in `phone.js`). It is built on the desktop screen `ko` and gives the same orders, so nothing in the rules knows about it. `onPhone()` in `screen.js` chooses: narrow, very low, or a small touch screen. When the window changes size, `wear` in the game file swaps the two.

- **Four buttons** are always there: Build, Train, Workers, Army. Upright they are below, sideways they are on the right. The first three open a sheet, Army selects all fighters.
- **Less to select.** Build takes a worker by itself, Train finds the nest or the barracks, "Send one" moves a worker from the biggest group, and new workers go to the resource with the fewest.
- **Taps on the map.** A tap closes an open sheet first. Fighters sent with a tap fight on the way ("Only walk" is a button). A worker is let go after its order.
- **First battle.** One card tells the goal. Then the battle runs and `lesson` points at one button after the other. A step ends when it is really done.
- **Ideas** (`idea`) offer one next step. Nothing happens until it is pressed. Settings can switch them off (`tips`).
- `draw` writes a part only when its text has changed and no finger is on it. Otherwise the tap would be lost.
- `kit` at the end of `ko` in the game file hands over the few helpers that `phone.js` needs.

Checked in Chrome with pretend touches at 360×640, 375×667, 390×844 and 667×331. Not tried on a real phone.

## Playing with friends

Two to four people play one battle, each on their own device. Bots play the colonies that are left. It works on ONVO only, because ONVO makes the rooms, the invitations and the chat. On an ordinary page the button is not there.

Think of a chess game by phone. Nobody sends pictures of the board. Both people have a board at home and only say the moves. Here every device works out the whole battle, and only the orders travel:

1. An order goes to the host. Nothing happens in the battle yet.
2. Five times in a second the host closes a turn: a number, and the orders since the last one. Everybody gets the same turns.
3. Every device plays turn after turn. The same start and the same orders give the same battle, to the last digit.
4. Every five seconds the devices compare one number for the whole battle. A device where it differs gets a copy of the host's battle. So does somebody who comes later.

An order works after about 0.2 seconds for the host and 0.4 to 0.7 seconds for the others, depending on the connection (measured with pretend delays). The marker and the sound of a click come at once.

**How people meet.** Everybody opens the play link. ONVO shows a card first: Create a room, Find a room, or Play alone. There are two ways to play together:

- **By invitation.** One person creates a room, copies the invitation in ONVO's panel and sends it. Friends type a name and join, without an account.
- **Public room.** The host switches on "Public room" in the same panel. Then everybody with the play link finds it under Find a room.

| What happens | What the game does |
| --- | --- |
| Somebody leaves | A bot plays the colony. It is given back when the same person returns |
| Somebody comes in the middle | They can take the colony of any bot |
| The connection breaks, or a phone shows another app | ONVO keeps the seat for 15 seconds, and the device catches up. After that a bot plays the colony. The person opens the invitation again and gets the colony back |
| The host is away | Everybody waits, up to 60 seconds. Then ONVO closes the room, and each person can finish the battle alone |
| Another person becomes the host | The battle goes on from the device that knows most of it |
| A device has a different battle | It gets a copy and the player notices almost nothing |

**The page of the room** (`lobby` in `lobby.js`) shows only what matters now:

| Who | What the page says |
| --- | --- |
| The host, alone | "Waiting for a player to join…", with Invite Friends. The mode, the map and the teams can already be chosen. Start Battle is dark |
| The host, when somebody has come | "Nour joined! You can start the game now." A gong sounds, also when the host looks at another page. Start Battle lights up |
| The others | "Waiting for Osama to start the game…" |

**Who plays with whom.** In two against two the page shows two boxes, "Your team" and "Other team", each person from their own side. The host has a button next to every person: "Play with me" or "Play against me" (`swap` in `room.js`). A bot makes room when there is one, otherwise two people change places. The host never moves this way. Guests can take a free place or the place of a bot themselves. Somebody who has no colony yet is named, and "Play two against two" gives them one.

A game cannot close an ONVO room by itself. So Cancel opens ONVO's panel, where the button "End room" is ("إنهاء الغرفة").

**Names.** ONVO gives the game only a label such as "Player F296" for somebody with an account. So the page of the room has a field for a name. It is kept in the settings, goes to the host as a message and stands in the table of the room (`names` in `room.js`). In the battle the name is at the top, above the nest of that person and above the army that has left it. `nameTags` and `withNames` in the game file do that.

**Who attacks whom.** The rules know only colonies, never names. `tell` in `rules.js` puts the colony that attacks into `by`, and `withNames` turns "Your nest is under attack!" into "Osama is attacking your nest!". `tellRaid` tells the attacker and the ally that an attack has begun.

**In a room nobody starts a battle alone.** ONVO asks for that. The main menu then has Back to the Room instead of New Skirmish and Continue. A battle alone that was open is saved and goes on after the room. The menu of a battle shows who plays which colony (`crew` in `lobby.js`).

**How the messages leave** (`#pump` in `room.js`). ONVO's documents allow 20 messages per second for one person. The first real room showed the rest of the rule: of several messages that come at the same moment, ONVO takes two and refuses the others. The first version sent everything that had piled up at once, was refused, sent it again at once, and the guests got nothing any more. So now:

- One message at a time, at least 60 ms apart, and never more than two without an answer from ONVO.
- Turns never stand in a line. `news()` in `online.js` puts all turns that had to wait into one message.
- What ONVO refuses goes again after 0.2 seconds, then after 0.4, and so on. Everything else that gets lost, the others ask for.

`online-line.test.mjs` plays this through: a host whose page stands still, many orders at one moment, and a very long order. The pretend room refuses messages like the real one.

**Before you change the rules**, remember that every device must get the same result:

- No `Math.random`, no clock and nothing from the screen in `rules.js`, `fence.js`, `fly.js`, `march.js` and `field.js`.
- `sin`, `cos`, `atan2` and `hypot` come from `exact.js`. Browsers differ in the last digit of their own ones. `+ - * /` and `Math.sqrt` are the same everywhere.
- Everything in `state` must survive `JSON.stringify`.
- Never write 0 for "the player". The rules get the colony as `team`, the screen uses `ME`.
- A message for people goes through `tell` in `rules.js`, which makes one for each person.
- A new kind of order needs a line in `COMES` in `online.js`, or it is thrown away.

Try it with two windows on this computer. It uses a pretend room (`onvo/pretend.mjs`) that follows ONVO's documents:

```powershell
node games/ants-of-empire/onvo/try.mjs
```

Then open `http://127.0.0.1:4321` in one window and `http://127.0.0.1:4321/?who=2` in another, and choose Play with Friends in both.

Measured on this laptop with two game windows and two scripted players: 113 orders, four identical battles, no repairs, 480 bytes per second for the whole room. The largest message had 707 bytes. The host sends about 5 messages per second and the others about one.

Limits to know:

- The person who opens the room needs an ONVO account. Friends can come as guests.
- A free room closes after two hours. The host can then open a new one.
- The battle runs through the host's device, so a computer is the best host. When a phone shows another app for a minute, the room closes for everybody.
- Every device holds the whole battle, so somebody with a changed game could look through the fog. That is fine among friends.
- Only Chrome was tried. Safari and Firefox should give the same digits, but nobody has checked that.

## Ants are never locked in

Buildings may stand 0.7 steps apart, but an ant is 1.0 to 2.2 steps wide. So a few buildings can close a small yard.

- An ant always takes the normal way first. When there is none, it squeezes through the narrow gap between two buildings (`findNecks`, line 121). It never walks through a building.
- New ants hatch on a side of the building that leads out (`roomy`, line 147).
- An ant that falls behind its army finishes the way alone (`line` in `assets/march.js`).
- Trees and fences keep their gaps closed, so no enemy slips past the end of a fence.

Measured in crowded colonies: 349 of 760 ants got stuck before, 0 of 940 now.

## The wasps

The barracks trains wasps in Age III: 90 food and 60 amber, 17 seconds, 140 health, 18 damage, six per colony.

- A wasp flies in a straight line over fences, trees, ponds and buildings.
- High in the air only towers, the nest, spitters and other wasps hit it (`canHit`). While it stings, and 1.3 seconds after, every ant next to it can bite it.
- In a mixed army the wasps keep the pace of the ants on the ground.
- The rival trains wasps in its Age III and sends them, three or more at a time, to the place with the fewest towers and spitters around it (`weakSpot`). Age III starts after about 12 minutes on Normal and 7 on Hard. On Easy it has none.

Measured with scripted battles on Normal. They show the direction, not exact odds:

| Battle | Result |
| --- | --- |
| 14 ants attack the rival at 12 minutes | 2 left after 30 seconds |
| The same with 5 wasps | 7 ants and 4 wasps left |
| Wasps alone, again and again until minute 16 | The rival nest keeps full health |
| Rival wasps against a fence, 14 fighters and 2 towers | Your nest falls to 63% at worst |
| The same without towers | Your nest falls to 22% at worst |

## Menus, saves and audio: `assets/index-Cm8bdb08.js`

| Part | Line |
| --- | --- |
| Language choice | 218 (`Mr`), 224 (`l`), 1134 (`Dt`), 1144 (`Ot`) |
| Read and write settings | 325 (`he`), 326 (`ee`). Both come from `save.js` |
| Full screen button | 346 (`Pr`) |
| Audio files and clips | 355 |
| Default settings | 370 (`I`). Quality 3 means automatic |
| French names | 482 (`Re`) |
| How to Play pages | 697 (`gn`), 901 (`bn`) |
| Quick tutorial | 970 (`vn`) |
| Main menu, new battle, pause, settings, end screen | 1157, 1188, 1208, 1228, 1256 |
| **Saves** | 1271 (`pe`), every 10 seconds from 1561 |
| Start a battle | 1320 (`Ye`) |
| Menu buttons | 1395 (`He`) |

What a save contains is decided in the game file at line 7343 (`snapshot`). Old saves are brought up to date by `restore` in `rules.js` and `upToDate` in `field.js`.

## Play and drawing: `assets/game-DLOMsln0.js`

| Part | Line |
| --- | --- |
| Shape builder and all 3D models | 199 onward |
| **Fence and gate models** | 2716 (`fenceModel`), 2814 (`twigFence`, level 1), 2846 (`gateModel`). The doors open in 5974 (`door`) |
| Drawing all units and buildings | 3508 (`Zs`) |
| **World view**: camera, fog, picking, effects | 5414 (`po`) |
| Load everything before the battle starts | 5497 (`prepare`) |
| Screen resolution | 5517 (`resize`) |
| What a tap or click hits | 5574 (`pick`) |
| Fog of war | 5588 (`reveal`) |
| **Green ground where a building fits** | 5652 (`zones`) |
| Building preview | 6112 (`cursor`) |
| Fence preview | 5710 (`ghostFence`), 6086 (`fenceCursor`) |
| Draw one frame, redraw shadows | 5798 (`render`), 5983 (`refreshShadows`) |
| Minimap | 6231 |
| **HUD** | 6538 (`ko`) |
| HUD layout, one button, all command buttons | 6564, 6694, 6713 |
| HUD numbers, prompt, attack countdown | 6986 (`refresh`), 6971 (`fenceText`) |
| **Match loop and input** | 7147 (`Ao`) |
| **Half of the army** | 7328 (`splitHalf`) |
| **Placing a fence**: start, leave, tip, draw with a finger | 7278 (`planFence`), 7297, 7307, 7615 (`drawFence`) |
| Select, give an order, click | 7484, 7531, 7557 |
| Mouse and touch events, selection box | 7620 (`bind`) |
| Keyboard | 7758 |
| First place offered for a building on a phone | 7845 (`suggest`) |
| Squads | 7878 (`controlGroup`) |
| HUD button actions | 7894 (`action`) |

## What ONVO needs

Checked against ONVO's online documents on 25 December 2026 and played on ONVO itself, also in real rooms. The game has been in the ONVO Store since 26 December 2026: <https://onvo.me/games/ants-of-empire>. On 27 December the Store served version 12. The older play link still works and served version 10, which has the same code:

<https://onvo.me/games/share/link_69a214a2ffe85eb6cc5bf069ce16c31e6b947cc4>

Version 13 (the phone screen and the choice of teams) was handed in for review on 27 December 2026.

A change in the game reaches the Store only with a new version, a new review and a new release there. The play link is moved separately.

Everybody who has the link can play and pass it on. To close the link, open [My games](https://onvo.me/my-games), choose Ants of Empire, and press Stop availability next to the link ("إيقاف الإتاحة").

ONVO changed its page and its documents several times on that one day, so read the documents again before a bigger change.

Make the upload folder and check the limits. This only copies files:

```powershell
node games/ants-of-empire/onvo/pack.mjs
```

Play that folder in the copy of ONVO's frame, at `http://127.0.0.1:4321`:

```powershell
node games/ants-of-empire/onvo/try.mjs
```

Upload it by hand: open [My games](https://onvo.me/my-games), choose Ants of Empire, then Upload new version, and choose the folder `games/ants-of-empire/onvo/upload`. The new version stays private. The play link keeps serving the old one until you press "Update the available version" next to the link ("تحديث الإصدار المتاح"). The address stays the same.

An update has two effects for the players. Somebody who still has the old version open must load the page again before playing with friends. And battles against bots that were saved through the link start new, because ONVO keeps them on each device, separately for each version.

The limit is 250 MiB in 256 files. The game has 8.4 MB in 90 files.

`onvo/onvo.json` holds the title, the English and Arabic descriptions and the player settings, such as four seats per room. ONVO keeps its own copy, so a change here must be sent to ONVO before the next upload.

### Rules for code that runs inside ONVO

- ONVO gives every file a new address. It corrects `src` and `poster` in `index.html`, `url()` in style sheets, `import` lines, `fetch` and the `src` of a picture or a sound. It does not correct a picture inside HTML text, so write `file('art/nest.webp')` there (`files.js`).
- `import` needs a fixed name at the top of the file. `import()` in the middle of the code does not work.
- Other sites and the browser's own storage are closed.
- Messages from other players arrive through `window.OnvoGame.mount` in `index.html`. ONVO's documents describe that for script games only, but ONVO calls it for this HTML game too. If ONVO ever stops, Play with Friends shows a red message.
- The same way brings two of ONVO's settings: its sound switch, and how much its bar covers when a player lets it float. `uncover` in the index file turns that into the lengths `--onvo-top` and so on, and `additions.css` moves the pages below the bar.

### How saving works on ONVO

The browser's own storage is closed there. `save.js` waits up to 4 seconds for `window.onvo`, reads two documents, `settings` and `battle`, and then lets the game start.

- **Limits.** 128 KiB for one document and 256 KiB for one player. The skill files in `.claude` still say 32 KiB, which is the old limit.
- **Size.** The fullest battle of four measured 132 KiB as plain JSON. `pack` writes the names of the fields once and each ant as a row of values, which makes it 89 KiB. Nothing is left out or rounded.
- **When.** Every 30 seconds, and at once on pause, on exit and when the page is hidden. A paused battle is not sent again.
- **Two devices.** If another device saved the battle in the meantime, the player is asked which one to keep.
- **Errors.** After a failed save it first reads what ONVO holds, then tries again more and more slowly. When ONVO refuses for good, the player gets a message.
- The learned picture quality (`pace`) stays on the device and is learned again each time.

### Done and still open

| What | State |
| --- | --- |
| Saving, pictures, full screen button, three.js license | Done |
| Battles, saving and continuing on ONVO itself | Done. Through the play link a save stays on the device, separately for each version |
| Playing with friends | Done in real rooms, with one host and up to three guests on this laptop: invitation, public room, joining in the middle, loading the page again, leaving, a lost connection, the end of a battle |
| Real phones, Safari and Firefox | Not tried. Phone sizes were checked in Chrome on this laptop only |
| Pause when the player opens an ONVO panel | Done, when the click leaves the frame |
| Space for the ONVO top bar | `"layout": "standard"` in `onvo.json`, so ONVO keeps its bar above the game. A floating bar works too |
| ONVO's sound switch | Done |
| ONVO's graphics settings | Open. The game has its own picture quality in Settings |

## Ideas for a faster download

ONVO has room for much more, but a smaller game starts sooner on a phone. Written before the speed, Arabic, army, fence, wasp and online work, which added about 280,000 bytes of code and styles. Image sizes were measured by re-encoding the real files as WebP in Chrome. Code is measured with indentation removed. Audio is calculated from length and bitrate, not encoded yet.

| Part | Now | Plan | How |
| --- | ---: | ---: | --- |
| Code and CSS | 844,175 | 770,964 | Remove indentation |
| Fonts | 172,984 | 78,940 | Drop the old `.woff` copies |
| Menu, map, icon and upgrade pictures | 2,181,594 | 360,440 | Smaller and lower quality |
| Forest textures | 1,339,190 | 436,614 | 768 to 512 pixels |
| Music, 92 seconds | 2,159,133 | 1,104,000 | 188 to 96 kbps |
| Forest ambience, 36 seconds | 818,637 | 288,000 | 182 to 64 kbps |
| Sound effects | 453,660 | 87,000 | Keep only the 10.8 seconds that are played |
| Page, icon, launcher | 2,209 | 2,129 | |
| **Total** | **7,971,582** | **about 3,130,000** | |
