# Rooftails

![The Cinnamon cat in Lantern Market](art/cover.jpg)

Chase your friends across a rainy market built on six rooftops. The host chooses **Seek** or **Hide**. With one player, bots take the opposing side. With friends, the game assigns teams and rotates the other seekers each round. Up to eight players can join.

## Play locally

Run `npm ci`, `npm test` and `npm run build` here. Follow [the shared creator workflow](../../README.md) to publish `dist/cover.jpg` and `dist/game.js` or to install ONVO's optional preview tools. For offline play, run `npm run build:solo` and open `dist/solo.html` in a browser with WebGL 2.

Sign in to the hosted player. Select **Invite** or **+** in the shared ONVO bar to create a room. Send the invite to another browser with access to the same stack. For a coded room, share the code separately. Choosing an online room starts a fresh lobby. Close the ONVO panel to return control to the game. Localhost links work on the host or through a port forward. Voice needs a reachable LiveKit media path in addition to the web connection.

## Set up the next round

Open **Classic · 85s** in the lobby or on the results screen. The host can choose a 5, 12 or 20 second head start, a 45, 85 or 120 second chase, and 4, 7 or 10 seconds of flight on a full meter. Everyone can inspect the next round. The host can change it until they pick a role. A new online room starts with Classic.

| Mode | How to play |
| --- | --- |
| Classic | Seekers search containers and catch every hider before the bell. One survivor wins for the hiding team. |
| Lantern Rush | Hiders can also win early by running through three glowing rings. Both sides see the target, so seekers can intercept. Capture begins when the chase starts. Six routes rotate between rounds. |
| Pack Hunt | A caught runner joins the seekers after a short recovery. The last runner must survive the bell. With two people, a third cat joins as a bot. |

## Graphics on this device

Open the **Rooftails** title in the ONVO bar, then **Settings → Graphics**. Start with **Auto** resolution and reflections. For a slower phone, try **Low**, switch **Reflections** off and disable **Rain**. **Show frame rate** displays the local FPS. Each browser remembers its own choices. These settings are independent of room rules, hit detection, audio and other players.

On phones, the game caps the main drawing buffer at 870,000 pixels, limits pixel ratio to 1.42 before adaptive scaling and uses 540 rain streaks. Auto can skip moving reflections. Reduced quality uses fewer facets for round shapes. Nearby decorations that block the camera move out of the way locally. Solid buildings and hiding spots keep their collision and visibility. While the ONVO panel has focus, rendering slows to about 12 frames per second at most. The host continues its 60 Hz simulation.

## Win a round

- Hiders get a 12-second head start by default. Seekers cannot move or see them during that time. A hider who stays out of reach until the bell wins the round for the team.
- Stand beside a crate, tea chest, locker, fish cooler, basket or carton and choose **Hide**. Thirty containers are spread across the six rooftops. Each fits one cat. The view switches to a narrow opening you can look through. Stay as long as you like or choose **Exit** to slip out. Moving the stick leaves you inside. After leaving you need 1.55 seconds before hiding again.
- Seekers see the same **Search** action at empty and occupied containers. Checking one takes 1.1 seconds and holds you in place. A miss costs another 1.3 seconds before the next search. An occupied container catches the hider inside. There are no tracking arrows, trails, pings or scan abilities.
- Exposed cats can be tagged within 1.12 metres, with clear sight and no more than 0.9 metres of height difference. Caught players watch the chase in Classic and Lantern Rush.
- Both teams can fly. Take off from a rooftop to clear an alley. Steer while hovering, rise to cross a building or dive to get under an awning. Wings make you easier to spot. Your blue meter drains in flight, then recharges on the ground. Exhausting it forces a landing. Falling into the street returns you to a safe spot with a short recovery.
- In Lantern Rush, fly up to find the active lantern and come down to light it. Seekers can guard the objective instead of checking containers. The hide timer and flight choices apply to all modes.

| Action | Desktop | Touch |
| --- | --- | --- |
| Pick a role in the lobby | Seek or Hide buttons, or 1 or 2 | Tap Seek or Hide |
| Change coat | Swatch beside the roles | Tap the swatch |
| Move | WASD or up and down arrows | Use the left stick or drag on the lower left |
| Look or peek | Drag, or C to lock and release the cursor. Left and right arrows also turn. | Drag on the right |
| Sprint | Hold Shift | Push the stick to its edge |
| Jump or pounce | Space, with a running start to pounce | Jump, or Pounce while sprinting |
| Hide, exit or search | E | Tap the contextual action |
| Take off or land | F | Tap Fly or Land |
| Rise or dive in flight | Hold Space or Q | Hold Rise or Dive |
| Return to lobby in solo | R | Tap the return arrow twice |

## Integration

- `onvo.game.json` declares the guest policy, capacity, immersive layout, pointer lock and the player-owned `coats` room collection. `build.mjs` bundles the game with Three.js as `dist/game.js` and prepares the cover. The separate solo preview uses `onvo/preview`. The game has no external asset or runtime service dependencies.
- The ONVO parent owns identity, invitations, room access, moderation, chat, voice, fullscreen and device settings. `src/index.js` mounts in the game frame, applies the safe insets and input focus, and receives sound, camera and graphics preferences. The game opts into individual ONVO graphics controls using `graphicsOptions` and applies changes through `graphics(settings)`. No API credentials, microphone capture or raw WebSocket implementation live in the game.
- `src/district.js` defines the surfaces for physics, camera, hiding places and pathfinding. `src/match.js` steps the kinematic controller and round rules at 60 Hz. `src/rules.js` defines the mode choices and lantern routes. `src/rounds.js` surfaces round setup to the host and a read-only view to other players. `src/routes.js` supplies walking paths for bots.
- `src/network.js` keeps the current host in charge of the simulation. Clients send normalized directions and reliable actions. The host respects the room’s advertised rates for reliable actions, checkpoints and movement. It sends replaceable snapshots at up to 16 Hz, reduces idle traffic and saves room checkpoints for handoff and late joins. Input expires after 490 ms without a refresh. Remote players interpolate and the local cat predicts movement. A concealed cat's shared row contains only its player ID, a concealed flag and tag count. The host sends the container ID to that player in a directed event. On transfer, the previous host and returning owner can report the seat privately to the new host. If neither can restore it, the host reassigns a free hiding spot after a grace period. This is a casual trust model. A player inspecting traffic can see positions before another cat entered cover. The host knows every hiding place. A modified client can inspect room state and a modified host can alter outcomes. Competitive rewards would require server-side simulation and private visibility rules.
- `src/profile.js` stores personal wins, rounds and the preferred coat through ONVO private storage. Room members can see each other's coats. The API restricts writes to each player's own opaque owner key. No personal identifiers or scores appear in that collection.
- `src/city.js`, `src/ink.js`, `src/render.js`, `src/view.js` and `src/cat.js` generate and render the original scenery and cats. Geometry uses spatially batched instances. Static lighting is baked into a volume at startup. The renderer adjusts resolution, materials and reflections with frame time. At rest, slower devices reuse color and depth while actors and rain keep moving.
- [`creator.mjs`](../../creator.mjs) is a separate trusted CLI for manual creator operations. Building and testing do not upload to a public service. The game ships independently of ONVO's repositories and deployment.

## Tests and artwork

Install Playwright Chromium with `npx playwright install chromium` if needed. Build the game first.

| Command in this checkout | Coverage |
| --- | --- |
| `npm test` | All bridge crossings, routes to all 30 containers, collision and recovery, bots, scoring, role changes, rejected packets, eight-player packet sizes, migration, ownership and private saves |
| `npm run test:solo` | Chromium desktop and emulated mobile, pointer lock, coat persistence, both roles, hiding, rotation and simultaneous multitouch |
| `npm run test:modes` | Phone-sized round setup, rotation, flight, pouncing and Pack Hunt conversion. Included in `test:solo`. |
| `npm run test:touch` | High pixel density, portrait and landscape hit targets, touch-only loss and rematch, release outside controls, cancellation and rotation during a drag. Included in `test:solo`. |
| `npm run test:graphics` | Settings persistence, resolution and WebGL draw checks with reflections and rain on and off. Included in `test:solo`. |
| `npm run test:online` | A signed-in host and a separate guest against the local ONVO stack, coded entry, shared chat, movement, flight, tagging, rematch, host transfer during concealment, a targeted search, rule changes, different graphics choices, lantern capture, pack conversion and exit |
| `npm run test:full` | One rendered host and seven local SDK guests in a full room. Checks movement, actions, chat, signal size and room checkpoints. |
| `npm run test:resume` | A late guest joins an active chase. The test interrupts each browser’s room socket in turn, checks that the guest stays in the same private hiding place and verifies chat after leaving cover. |
| `npm run test:performance` | Frame intervals during camera turns, at rest and under the ONVO panel in software Chromium. Device GPU performance must be measured on the target hardware. |
| `npm run capture` | Replace `art/cover.jpg` with a 1600 × 900 capture of the actual game canvas. Rebuild to include the new cover. |

The browser checks save diagnostic screenshots under the OS temporary directory in `rooftails`. Override the directory with `ROOFTAILS_TEST_DIR`. Run the hosted tests with the test account and ports in [the shared guide](../../README.md).

### Mobile checks for the flight build

The Chromium touch tests exercise 320 × 568 and 568 × 320 at device pixel ratio 3, along with 390 × 844 and 844 × 390 at ratio 1. The small-screen test measures the actual hit rectangles, toggles the ONVO toolbar and fullscreen control, rotates mid-drag, cancels touches, releases outside a button and starts a second round without a keyboard.

On a shared Linux host, the `test:performance` run used Chromium with SwiftShader and a 390 × 844 viewport at pixel ratio 3. Auto settled on a 321 × 695 buffer. The median interval across 30 rendered frames was 50 ms while stationary and 133 ms during a continuous turn. The 90th percentile while turning was 250 ms. Low with rain and reflections off measured 133 ms median and 167 ms at the 90th percentile. Software rendering struggled in motion. Recheck on real iOS and Android GPUs before setting a production quality target, including sustained performance, thermal throttling and two-thumb reach.

### Captures

The cover comes from the starting view of the Rooftails local build in Lantern Row. The camera follows the Cinnamon cat looking north toward Moon Market. It is an unedited 16∶9 game capture. The landing reference credited to BlueTwelve Studio, *Stray*, informed the warm shop lighting, cool upper windows and low camera. All characters, routes, rooftop geometry, signage, textures and sound effects were created for Rooftails. No reference screenshots or game assets are bundled.

Compare the [view inside the tea chest](art/hiding.jpg) with the [seeker’s view](art/online.jpg). The [mobile flight](art/mobile.jpg), [landscape chase](art/landscape.jpg) and [round setup](art/rounds.jpg) show the adaptive controls. See [Lantern Rush](art/lantern.jpg) for the next rooftop objective and [a full room](art/party.jpg) for eight cats playing together. These are unedited Chromium captures. Only the cover is included in the game package.
