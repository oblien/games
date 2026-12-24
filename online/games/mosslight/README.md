# Mosslight

A standalone, original Three.js open world for one to eight players. ONVO supplies entry, chat, rooms, moderation, voice, fullscreen and mobile player chrome. This repository implements the island and its gameplay. It imports the public ONVO contract and uses the package preview renderer.

## Build and play

Run `npm ci`, `npm test` and `npm run build` here. Upload `dist/cover.jpg` and `dist/game.js` using [the shared creator workflow](../../README.md). The bundle includes the Three.js license. After installing the optional ONVO tools, run `npm run build:solo` and open `dist/solo.html` for offline play.

Run `npm run test:solo` for the offline browser check. Use `npm run test:online` against a running ONVO development stack with the test account described in the shared guide.

## Player integration

The `player` field in `onvo.game.json` selects the immersive overlay, any orientation and sharing of solo progress when creating a room. The ONVO SDK reports usable space through `viewport` in `mosslight/main.js`. The island HUD reads the resulting `--onvo-*` properties in `mosslight/style.css`. The test in `test/online.mjs` checks the reported top inset against the real toolbar on desktop and touch screens. Shared menu changes belong in `packages/onvo/player` in the ONVO monorepo.

## Play together

1. Open a game to play solo. Tap the thumbnail and game name for settings. ONVO stores solo progress in this browser when local storage is available.
2. Sign in and select **Invite** or **+**. Choose access by link, public listing, or private code. Select **Create room** to copy the current solo save into a new room.
3. Select **Copy invite** and open the link in a second browser window on the same origin. On a phone, use a reachable HTTPS preview link. A localhost link points at the device that opens it. Send private codes separately. The second player selects **Join room**.
4. Open **Chat** to talk. The player count opens the roster. Room audio is available when the host plan and room settings allow it. Your mic starts off. Tap the mic in the top bar once to speak and again to turn it off. If your browser asks, allow microphone access. Use **People → Microphone** to switch devices. ONVO room audio uses the LiveKit browser SDK. The mic reacts to input locally and stays on across quiet periods. Use the menu by a player to silence them locally. Owners control chat and voice, grant or revoke moderator status, manage bans and hand off ownership. Owners and moderators can lock the room, mute a player, kick them for a minute or ban them. Only an owner can act on a moderator. **Leave room** restores the player's separate solo progress.

A room is an in-memory copy. Leaving does not overwrite your solo world. A brief socket loss triggers resume. Reloading creates a new seat. Room bans and mutes follow the signed-in account or the anonymous browser cookie. Test moderation with two different browser profiles. The standalone SDK lab, integrated development stack and temporary previews have independent room services. Stopping a service ends its rooms.

Tap the four-corner button beside the title to enter or exit full screen. ONVO keeps the game, room and chat together. When a browser blocks full screen, focus mode collapses the toolbar. Tap the title to reach people, chat and settings, or tap the four corners again to restore the toolbar.

## Explore Mosslight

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

Run these commands from this game folder. Start the development stack for the browser checks and captures.

```sh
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
