# Undertow

An online-only social deduction game in an underwater research lab. The ONVO game ID remains `nightfall` so existing game links keep working. Every seat belongs to an ONVO player. There is no computer player, role picker or offline simulation.

## Start a game

Choose **Play online** to open the ONVO room panel. Create a room and copy the invite, or join a listed room. Send any room code separately. The ONVO toolbar also provides Invite, room management, microphone, chat, settings and fullscreen. The host can start once at least two people are connected. Everyone can explore and try the machines while waiting. The start of a round clears that work.

| Connected players | Round | Win conditions |
| --- | --- | --- |
| 4–8 | Social deduction | One secret killer. Crew finish the task bar or vote out the killer. The killer wins by reducing the surviving crew to one or running out the four-minute clock. |
| 2–3 | Quick hunt | One hunter. The crew can recognize the hunter in sight. Finish three tasks with two players or four with three players. The hunter needs to kill everybody else or outlast the timer. No meetings in this mode. |

The server draws roles each round. The number of connected players at the start sets the mode. Anyone who joins during play waits for the next round. A short reconnect preserves the seat and private role. The server never substitutes another actor. If the killer leaves permanently, crew win. Use Lobby to regroup or Play again for a new deal.

In the lobby, use **Edit round settings** to adjust the round clock, task quota, kill cooldown, meetings and radio mode. With **Meetings** off nobody can report a body, call a meeting or vote. The crew win only by finishing the task bar, the killer in the usual ways, and everybody can talk during the round. **Sonar** gives crew six seconds of anonymous room counts. The killer can trigger a pressure breach. In a hunt, seal Pumps. In deduction, seal both Pumps and Reactor. Run to a red valve, tap **Seal** and stay still for 2.2 seconds. Moving interrupts the repair. Complete both repairs or report a body before the 42-second countdown expires.

## Dressing room

In the lobby, choose **Character** (or press L). There are eight: Diver, Axolotl, Shark, Octopus, Puffer fish, Crab, Penguin and Fishbowl. Whoever does not choose, or picks **Random**, is given one by the referee, and nobody gets a character twice while others are free. Then pick one of 50 full costumes, or mix hats and hair, glasses, faces, clothes and extras such as capes, wings and bags. Everything fits every character. Everybody in the room sees your look in the lab, on the cameras and in meetings. The character has your player color, and names still use it. The wall of screens keeps showing the same white figure for everyone. The look is saved with ONVO storage and comes back in the next room. Changes during a round count from the next one.

Everything is drawn with code. Clothes are in `src/wardrobe.js`; add an entry to one of its lists and it appears in the dressing room. Characters are in `src/shapes.js`; each one says where hats, glasses, clothes and held things go.

## Controls

| Intent | Keyboard | Touch or mouse |
| --- | --- | --- |
| Walk in any direction | WASD or arrows | Drag the stick, drag the floor or tap the floor you can see |
| See the map and what is left to fix | M | Tap the mini map or the line under the progress bar |
| Use a console | E | Tap Use at a yellow marker |
| Open the dressing room (lobby) | L | Tap Character |
| Report a body | R | Tap Report near the body |
| Call an emergency meeting | V at the globe in Control | Tap Meeting at the table |
| Kill the highlighted player | Q | Tap Kill when the red ring appears and the countdown ends |
| Scan room occupancy | C | Tap Sonar |
| Start a pressure breach | X | Tap Flood |
| Seal a valve | E at a red valve | Tap Seal |
| Cut the lights | Z | Tap Lights |
| Hide in a tunnel | F by a red hatch | Tap Hide |
| Move to another tunnel while hidden | 1–5 | Tap its name |
| Climb out of the tunnel | F | Tap Climb out |
| Close a puzzle or map | Escape | Tap × |

On a phone, one thumb can hold the stick while the other presses any button. Nothing walks for you. The map shows what is left, and players find their own way there.

The missions are clearing bubbles in the Aquarium, scanning for signals in Sonar, matching cables in the Reactor, turning valves in Pumps, loading Cargo, fueling the sub in the Dock and playing back a pulse in Med bay. Each crew member can complete each console once per round. A killer can fake any task. Fake tasks add no progress.

The Cameras room, between Control, Cargo and the Dock, has a wall of screens. Stand there and press E (tap Watch) to see the Aquarium, Sonar, Reactor, Cargo, Dock and Med bay live, with who is there and who is working. Without pressing anything, the wall itself already shows those rooms with people walking in them, but every figure looks the same, so it tells you where somebody is and not who. The camera lights in those rooms blink red for everybody while anyone watches. Cutting the lights cuts the picture for the crew. Pumps, Control and the passages have no camera.

Walls block the view, furniture does not, and it turns see-through while anyone in view is behind it. Floor out of view is darker. Anyone who walks into it stays visible for two seconds, then fades out. A body stays where the victim fell until a meeting. Only nearby players with a clear line of sight can see it. Whoever is killed first sees a short cartoon of how the killer got them, played by both characters in their own clothes. There are ten (`src/deaths.js`), and none comes twice before all have been seen. Skip, Escape or Space ends it. Killed or ejected crew move as ghosts and can finish tasks. A ghost sees everyone nearby, through walls, darkness and tunnels. A message tells them once who the killer is, and nobody carries a mark. Ghosts cannot vote, report or call a meeting. Ghosts have their own ONVO chat and voice. In deduction rounds the living group communicates in meetings by default. Choose Live before starting for in-round conversation. You must enable the mic again when your audience changes.

During a meeting, use the color and the four-character ONVO player suffix to identify each other. Discuss through the ONVO toolbar, choose a suspect or Skip, and confirm once. The vote ends after 42 seconds or when every living player has voted. A tie or a winning skip vote ejects nobody.

## Build and run

Run `npm ci`, `npm test` and `npm run build` here. The build uses the originals in [art](art/README.md) to produce the cover and embedded WebP textures. Use [the shared creator workflow](../../README.md) to stage `dist/game.js` and `dist/cover.jpg`. Sign in to create a room and use separate browser profiles to try multiple players.

ONVO mounts `src/index.js` in the game frame. The game asks ONVO to open the room panel and sends movement and actions to the private `@rules` recipient. The shared player owns networking, chat, voice, invites and moderation. Personal round records use the `undertow` storage key.

### Trusted referee

This online-only game requires a room worker with the matching referee. The ONVO operator reviews and installs `referee.mjs` together with its `src/` dependencies on every eligible worker. Pin the exact staged version in the worker's `ONVO_ROOM_RULES` mapping before opening a room. For example, a first release could use the following entry.

```json
{"nightfall/1":"/srv/games/nightfall/1/referee.mjs"}
```

Merge the entry with any existing rules. Keep old versions available while rooms drain. Uploading the client never installs server code. The referee checks seat ownership, positions, action ranges, timing, puzzle answers and votes. Keep the shared deck and layout identical between browser and referee. Active matches live in worker memory and end if that worker restarts.

## Checks

Run `npm test` for the server rules and geometry. With the local stack up, run these from the game checkout. Browser checks use Playwright Chromium.

| Command | What it exercises |
| --- | --- |
| `npm run test:online` | Five independent sessions, a late sixth, reconnect, chat, a kill during wiring, a ghost completing a task, report, ballots and rematch |
| `npm run test:tasks` | All seven machines, rotating a phone, shared progress, a fake task and crew victory in a two-player hunt |
| `npm run test:movement` | Delayed movement messages, keyboard, touch, gesture cancellation, navigation and chat interruption |
| `npm run test:channels` | Three browsers, two LiveKit groups, no cross-group audio, private text and live reassignment |
| `npm run test:breach` | Host settings, phone controls, private sonar, flooding and valve repair |
| `npm run test:voice` | Two synthetic microphones, device replacement, received audio during travel and release using ONVO’s voice test harness |
| `npm run test:performance` | Frame timings during travel in desktop and high-DPI phone-sized Chromium |

For voice tests, set `ONVO_VOICE_HARNESS` to the ONVO voice test harness path and run a test LiveKit stack with a Plus test host. Treat timing results as measurements of that browser and machine. A phone-sized browser is an emulation.

## Gameplay captures

### Build 21

[Five players in the Reactor](docs/21-reef-killer.jpg) · [Touch controls](docs/21-movement-phone.jpg) · [Dive plan](docs/21-undertow-plan.jpg) · [Flood](docs/21-undertow-flood.jpg) · [Private ONVO chat](docs/21-undertow-private-phone.jpg)

The ONVO HTTPS preview served client digest `df6f0a5acdb2b2f95cbe058bf513a8d746b39fa02ab50f520efcc56bd2cfed0f` on 21 December 2026. Captures used independent Chromium sessions and emulated phone input.

During short automated traversal runs in that preview, Chromium averaged 56 FPS at 984 × 622 and 53 FPS at 390 × 844. Adaptive resolution was enabled. With 150 ms of extra outbound movement delay, first paint took 23 ms for a key and 4 ms for a tap in a separate run. These figures measure local presentation. They exclude server confirmation time. In the eight-seat replay test, one seat received 33,673 JSON bytes for 128,004 bytes of equivalent full views, before transport overhead.

### Build 18

These are unedited Chromium captures of Undertow build 18 in the ONVO preview on 21 December 2026. They show ONVO browser test sessions. The phone view uses touch emulation.

[Five players in the Reactor](docs/reactor.jpg) · [Touch controls in Control](docs/touch.jpg)

Client digest `62e9407700926fefd51367599a55ac84b14e39973dc39d27c6b7535af022a6dd`.
