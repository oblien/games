# Mosslight

Begin in the meadow. Explore and build with friends, take a drive or fly with a dragon. Use **Start Arena** to turn this same island into a battle royale or team up to hunt three dragons. Verdant Isle is still available from the arena menu.

## Play locally

[Play Clover Bay](CLOVER-BAY.md) for driving, island deliveries, time trials and the shared garage. Press **I** from the meadow or use **Clover Bay** in the journal.

Use Node.js 22.15 or newer. From this game folder run the following commands.

```sh
npm ci
npm test
npm run build:wifi
node dist/wifi/server.cjs
```

Open [localhost on port 8097](http://localhost:8097). The server binds to `0.0.0.0` on a trusted local network. Set `PORT` to change the port or `MOSSLIGHT_LOCAL=1` for loopback only. Keep the port off the public internet.

**Play with friends** creates a room from your current solo save. Share the displayed link with people on the same network and keep the game tab open. Progress in each room lasts until the last player leaves. Leaving the room restores the solo world saved in that browser. The folder `dist/wifi` can be copied to another computer with Node.js. See [the local play guide](wifi/PLAY.txt).

## Start Arena

Select **Start Arena** on the island, press **P** on foot, open the journal with **M**, or walk to the striped balloon in the meadow. A guest can ask the host to take everyone. Use the difficulty button to choose Relaxed, Regular or Expert.

- **Island Arena** opens across the entire county, central island and northern Dragon Lands, including both road loops and saved construction. Pick one of 18 districts on the map or use the arrows. In solo play, **Drop now** or Enter starts the glide immediately. Rooms share a seven-second countdown. Rival teams have separate landing sites and partners descend together. Steer your parachute to loot and break open green caches. A purple egg or two eliminations unlocks a dragon for this round. The wild dragon will fight back if you attack it.
- **Dragon Hunt** starts on foot in the meadow. Defeat Cinder, Skadi and Veyra in four minutes, solo or with up to seven friends. All hunters work together. Use **Track**, aim for the head and keep moving until the danger circles fade. A fallen teammate rejoins when the group defeats a dragon. Each win in the sequence unlocks a new mount. Try Cinder’s fire against Skadi, Skadi’s frost against Veyra and Veyra’s lightning against Cinder.
- **Verdant Isle** keeps the original coastal battle royale, with its own landing sites, supply drops and storm.

The two battle royales support free-for-all and Duos. A solo run pits you against eleven bots. For a practice match with a teammate, choose **Bot duo** in Island Arena. Brook will follow safe waypoints, cover you and try to reach you for a rescue. Room hosts can fill to twelve or choose **Friends only** with at least two people, or three for Duos. Friends pair by join order, starting with the host and first guest. Send a waypoint by tapping the map, pressing **N** or clicking the middle mouse button while aiming. In Island Arena, reach a fallen teammate’s green beacon within 20 seconds. Press **E** or tap **Rescue teammate** once and stay close for 2.2 seconds. Moving away or taking damage interrupts the rescue. Each ranger can return once, with 55 health.

The opening safe zone covers the whole playable map for 56 seconds from the start of the countdown. The white dashed circle shows the next safe zone. When the storm approaches, the arrow points toward safety and gives the remaining distance in metres. The final circles converge on land. Clover Bay remains a separate ferry destination.

### Equipment and dragon bonds

You start with an Ember AR and a Sprig sidearm. The Sprig has unlimited reserve ammo. Pick up a weapon to replace the active slot. The armory lists damage, magazine size and zoom for all six guns. On the main island the thorn blade knocks opponents back and opens a cache in one cut. A bramble wall costs 35 energy and provides temporary cover until it breaks or 22 seconds pass. A spring costs 25 and launches anyone who steps on it for the next 16 seconds. Energy regenerates.

In either island mode, defeat a dragon as a team or deal at least a quarter of its health in damage before it falls. Its bond appears in the island journal. On foot, open **M** and select a dragon under **Call to me**. Saved bonds are available at the start of Dragon Hunt. Island Arena starts everyone on foot after landing. Your first combat unlock also gives access to your journal’s dragons for the rest of the round. Flight lasts 14 seconds, followed by a 17-second rest. Losing the wing shield forces a glide.

Return to the island from the menu. In a room the host first ends the match, then selects **Back to island**. Equipment, temporary cover, springs and damage reset. Ordinary island saves from earlier versions still work. Solo victories stay in that save. A room shares bonds through its island save. The Wi-Fi edition also keeps your own earned bonds in this browser when you leave a room, alongside your separate solo island.

Win either battle royale and a **Victory crown** appears on your island hat. Open the journal to take it off or put it back on. Friends can see it on your traveller. Solo wins unlock it in the island save. The Wi-Fi edition also saves a room win to the winner’s own browser. In ONVO multiplayer, a room award lasts for that session.

### Match controls

On phones, use the stick or drag on open ground at the lower left. A gold ring means you pushed far enough to sprint or dive. Keep moving with one thumb while you drag the sight to aim or drag the bullet to fire and turn. Tap the sight to toggle zoom. Adjust **Look speed** in the field guide. Select **Performance** to reduce rendering load. This is the **Lite** setting in the island journal.

For a local game, [open the Arena menu](http://localhost:8097/?arena=1) after starting the Wi-Fi server. Run `npm run test:arena-touch` to test simultaneous contacts in a two-player room with Playwright Chromium.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move, sprint, dive on approach | WASD, hold Shift | Push the stick to its edge |
| Jump, climb low cover, glide | Press Space to jump, hold to climb or glide | Tap or hold the up arrow |
| Crouch or slide | C, or C during a sprint | Tap crouch |
| Look, aim and fire | Mouse, right and left buttons, or arrows, Q and F | Swipe the view, tap the sight and drag on Fire |
| Swap, reload, pick up or rescue | 1 or 2, R, E | Weapon, reload and item buttons |
| Grenade and first aid | Hold G to aim, release to throw. H to heal | Drag the grenade and release. Tap the medical icon to heal |
| Thorn blade, wall and spring | Z, B, X | Blade, Wall, Spring |
| Track the dragon | Y, move the camera to release | Track, swipe to release |
| Ride, dismount, choose dragon | T to mount or land, 3 to cycle before mounting | Ride, Land, dragon name |
| Dragon combat | Fire to attack, Space to dash, hold to climb, C to dive | Fire, up arrow and crouch |
| Switch view and ping | V to change perspective. N or middle-click to mark your aim, or open M and click the map | FPP or TPP. Open the minimap and tap a position |
| Scores and menu | Tab for scores, P or Escape for menu | Menu, then Scores |

The menu pauses solo play. Online matches continue while you read the map, chat or check scores.

### Display and audio

Select **Graphics** in the island map or **Resolution** under **Controls** in the arena. Auto adjusts the rendering scale as you play. High prioritizes the full scene and Performance lowers the pixel count and trims distant detail. The same choice follows you between the island and combat.

Nearby shots and footsteps play in stereo. Orange marks on the compass show where enemies fired. Blue marks show where they stepped. A double arrow means the sound came from behind. Crouch for quiet steps. You can turn these markers off under **Controls** and change how quickly the camera turns. Wi-Fi play remembers these settings in your browser separately from the world and its saves.

## Build for ONVO

Run `npm run build` for `dist/game.js` and `dist/cover.jpg`. The [shared creator workflow](../../README.md) covers the optional ONVO tools. Run `npm run build:solo` with those tools installed and open `dist/solo.html` for the offline player. The bundle contains the Three.js and font licenses.

The entry point in `mosslight/game.js` routes input and room events between the island and the arena. The island modes share one canvas, WebGL context and scene with exploration. The host resolves movement and hits at 40 Hz. Local rendering interpolates between the last two physics steps. The camera responds directly to aim input. Each island frame carries player poses, inventory, loot, temporary cover, rescues, hazards and the current dragon in one replaceable message under 2,048 bytes. The host can check incoming shots against the last 180 milliseconds of target poses. Cover and inventory always use the current state. The local Wi-Fi server implements the same game interface separately from the ONVO bundle.

## Player integration

The `player` field in `onvo.game.json` selects the immersive overlay, any orientation and sharing of solo progress when creating a room. The ONVO SDK reports usable space through `viewport` in `mosslight/main.js`. The island HUD reads the resulting `--onvo-*` properties in `mosslight/style.css`. The test in `test/online.mjs` checks the reported top inset against the real toolbar on desktop and touch screens. Shared menu changes belong in `packages/onvo/player` in the ONVO monorepo.

## Play together on ONVO

1. Open a game to play solo. Tap the thumbnail and game name for settings. ONVO stores solo progress in this browser when local storage is available.
2. Sign in and select **Invite** or **+**. Choose access by link, public listing, or private code. Select **Create room** to copy the current solo save into a new room.
3. Select **Copy invite** and open the link in a second browser window on the same origin. On a phone, use a reachable HTTPS preview link. A localhost link points at the device that opens it. Send private codes separately. The second player selects **Join room**.
4. Open **Chat** to talk. The player count opens the roster. Room audio is available when the host plan and room settings allow it. Your mic starts off. Tap the mic in the top bar once to speak and again to turn it off. If your browser asks, allow microphone access. Use **People → Microphone** to switch devices. ONVO room audio uses the LiveKit browser SDK. The mic reacts to input locally and stays on across quiet periods. Use the menu by a player to silence them locally. Owners control chat and voice, grant or revoke moderator status, manage bans and hand off ownership. Owners and moderators can lock the room, mute a player, kick them for a minute or ban them. Only an owner can act on a moderator. **Leave room** restores the player's separate solo progress.

A room is an in-memory copy. Leaving does not overwrite your solo world. A brief socket loss triggers resume. Reloading creates a new seat. Room bans and mutes follow the signed-in account or the anonymous browser cookie. Test moderation with two different browser profiles. The standalone SDK lab, integrated development stack and temporary previews have independent room services. Stopping a service ends its rooms.

Tap the four-corner button beside the title to enter or exit full screen. ONVO keeps the game, room and chat together. When a browser blocks full screen, focus mode collapses the toolbar. Tap the title to reach people, chat and settings, or tap the four corners again to restore the toolbar.

## Explore Mosslight

Hold **Shift** on foot or push the touch stick all the way to sprint. Press **Q** or tap **Slide** while sprinting to slide. Jump during a slide to carry your speed. You can jump just after stepping over an edge, or press jump just before landing to bounce immediately. Turns and slopes affect your stride. Swim across the creek or take the bridges to keep your speed. On the road, use the handbrake to slide, then countersteer and release it to recover grip. Cruise steers around parked cars.

Tap **Fly** or press **F** in the meadow. Wait for the altitude to reach 12 m, then **Boost** straight through the first ring. Release the stick to hover. The compass points toward the nearest unfinished ring. A small up or down arrow indicates the height adjustment. Hold descend to touch down gently or fold the wings to drop. The orange spring flowers also launch you into the air.

Press **T** or tap the dragon icon to visit Dragon Lands. The shortcut chooses the next unfinished pair of shrines. Choose **Cinder**, **Skadi** or **Veyra** in the map to pick a specific dragon. Select **Ride** or press **E** on the landing circle to take off. Use the same flight controls as the wings. Follow the arrow to each shrine. Awakening all six turns on the aurora and increases flight speed across the room.

- **Aim** with the camera. Use **Y** or the crosshair button to track a nearby mounted dragon, interactive object or shrine. Cycle again or move the camera to release the lock. A click on the desktop world only toggles the cursor. Hold **E** or the highlighted action button to attack. Touch players can also tap targets directly.
- **Cinder** sets trees and wooden supply crates alight. They burn for ten seconds and leave stumps or debris. Direct impacts on solid ground also leave a short-lived flame. Player-built structures remain intact.
- **Skadi** extinguishes fires and restores damaged scenery. **Veyra** shatters supply crates and chains lightning to at most two other nearby mounted dragons. Large obstacles block casts.
- **Dragon duels** give each rider 100 HP per dragon. A hit takes 20 HP. Healing starts after six seconds without damage. At zero, the dragon glides down, drops the rider off safely and rests for 15 seconds. Riders, parked dragons and walkers take no damage.
- **Park** with **X** or the exit icon. **P** or the tree icon lands and ties your dragon to a nearby healthy tree within 14 m. A tied tree is protected. Each player has one parking spot. Parking another dragon returns the previous one to the roost. Use **Find** in the map to return, then **Ride** or **Untie**. Solo parking survives reloads on the same origin when storage is available. Room parking belongs to the rider’s seat and is released when the seat expires.

Open the map to jump between activities. Room members share discoveries, builds and targets. Water tags are scored per player.

- **Coastal drive** takes you to an available car near the outer loop. You can also take the white coupe near the village spawn across the suspension bridge. Pass through the eight checkered arches in any order. Each car has a driver's seat and one passenger seat. Stop beside a friend and have them select **Ride** or press **V**. Passengers can get out independently. Parking releases both seats.
- **Jump pads** takes you to a car near the inner loop. Build up speed before crossing the three striped pads. Green dots on the driving map mark the remaining arches, orange dots mark jumps and blue dots mark friends. The speedometer button toggles cruise and the camera button switches to a high view. Steering overrides lane assistance.
- **Splash park** equips a water pistol. Tap a disk or a friend to aim, or hold **Splash** to fire. The host checks range, obstacles, the first hit and the cooldown. Tagging is harmless. Return after knocking all five disks down to refill them.
- **Wildlife trail** takes you to the next hungry animal. Feed eight deer, foxes, rabbits and sheep, then select the trail again to replay.

- **Wind rings** lines you up with the next gate. Cross all nine openings in any order. Choose the activity again to replay.
- **Chime Garden** lights the next musical pad. Take turns stepping onto the highlighted pad to finish a five-note song. Three melodies rotate.
- **Balloon Bluff** has seven targets. Tap one on a touchscreen or use **Pop** to aim near the center of the screen. Select **Replay** for another round.
- **Sky treasure** brings you to an unopened chest. Find one on each of the three floating islands. Approach a turquoise arch to travel between them.
- The host can choose **Switch to starlight** in the map. All players see the same sky. Use **Bring back daylight** to change it back.

Follow the path to the mill or cross the creek. Bring three sun shards to each shrine to reveal the rainbow. Befriend lost ducklings and lead them to the nest near the boathouse. Try fishing by the water and reel in while the needle is green. Build cedar and moss platforms, then decorate them with lamps and flowering saplings. Each room shares 330 placements, with up to seven levels per tile.

On a computer, click the world once to look around without holding a button. Click again or press **C** to switch between camera control and a free cursor. **Esc** also releases the mouse. Dragging works with a free cursor and in browsers that block mouse capture. Move right to look right and down to look down. Select **Mosslight** in the ONVO header to invert either axis independently. ONVO saves your preference per game in this browser when local storage is available.

Press **R** to travel forward continuously on foot or in flight. Steer with the camera. Press R again or use a direction key to stop automatic movement. The map, losing focus and releasing mouse capture also stop it.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move and look | WASD or arrows, R to auto-run, C to toggle mouse look, wheel to zoom, J or L to turn | Steer with the left stick. Swipe the view in the direction you want to look. |
| Enter or exit a car | V, or E for the displayed action | Car icon or Drive, Ride and Exit |
| Drive, steer and drift | W and S for gas and reverse, A and D to steer, Space for handbrake | Pedals, left stick and Drift |
| Cruise and scenic camera | R and Z | Speedometer and camera icons |
| Ride a dragon | T, then E | Dragon icon, then Ride |
| Dragon breath | Y to lock on, hold E to fire | Crosshair, then hold Flame, Frost or Bolt |
| Dragon dash and camera | B and Z | Double arrow and camera |
| Tether or park | P or X | Tree or exit icon |
| Equip and shoot | G, then hold E | Droplet icon, then tap a target or hold Splash |
| Fly or land | F | Fly or Land |
| Climb or descend | Hold Space or Q / Shift | Hold ↑ or ↓ |
| Boost while flying | E | Boost |
| Jump and glide | Press Space, hold to glide | Tap or hold the up arrow |
| Gather, wave, befriend, light, fish, or place | E | Tap the yellow action |
| Build and remove | B to toggle, 1–4 to select, X to remove | Hammer, material tray and remove icon |
| Fast travel, quests and return to meadow | M or click the map | Tap the map next to the shard counter |
| Hide game controls | H | ONVO keeps the header available |

## Build and test

Run `npm test` for the simulation and room protocol tests. The browser checks use Playwright Chromium. The offline checks need the optional ONVO preview tools. Set `ONVO_GAME_CAPTURES` to save screenshots.

```sh
npm run test:solo
npm run test:royale-solo
npm run test:arena-hunt
# Reproducible rounds with delayed, lost and repeated inputs
npm run test:arena-stress -- 72
# Check the menus and controls on phone, tablet and desktop screens
npm run test:arena-drop
npm run test:arena-layout
# Local rooms test mouse aim, simultaneous touches, saved settings and rescues
npm run test:arena-aim
npm run test:arena-touch
npm run test:arena-rescue
# With the Wi-Fi server already running
MOSSLIGHT_LAN=1 ONVO_PREVIEW_ORIGIN=http://127.0.0.1:8097 npm run test:royale-room
MOSSLIGHT_LAN=1 ONVO_PREVIEW_ORIGIN=http://127.0.0.1:8097 npm run test:arena-room
# With a local ONVO room service
ONVO_PREVIEW_ORIGIN=http://127.0.0.1:7741 npm run test:royale-room
ONVO_PREVIEW_ORIGIN=http://127.0.0.1:7741 npm run test:arena-room
```

Start the development stack for the additional online checks and captures.

```sh
npm run test:online
npm run test:adventure
npm run test:dragons
npm run test:duel
npm run test:grove
npm run test:coast
ONVO_RIDE_TRACE=1 npm run test:coast
node test/ride-replay.mjs
npm run capture
```

### Shared driving

The driver owns the car simulation. The `drive` stream carries controls and time-stamped checkpoints. Other devices use the same local `drive()` physics for steering, road following and jumps. The passenger and camera follow one car. The driver's simulation resolves collisions with other cars and submits gate actions. Passenger predictions stay out of scoring. Both browsers need the current build.

Run `node test/ride-replay.mjs` offline to compare the previous pose renderer with the shared simulation under deterministic jitter. `ONVO_RIDE_TRACE=1 npm run test:coast` runs an eight-second cruise in two browsers and samples the actual frame positions for each seat. It reports frame pacing and the error in visible travel speed at full throttle. The regular coast test covers boarding, parking and the rest of the world interactions.

Use `node test/ride-network.mjs` to send a 16-second drive through a live SDK room with two Chromium clients. It uses the same preview origin setting as the coast test and leaves out WebGL to separate packet timing from graphics load.
