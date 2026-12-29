# Mosslight · Clover Bay

Start in the meadow and choose **Clover Bay** or take the ferry beside the boathouse. Walk up to the boat and use the highlighted action to arrive on foot at the marina. The journal and the **I** shortcut start you in your car in Old Town. Use **I** again or **Map → Mosslight** to return.

## Play locally

Use Node.js 22.15 or newer. From this game folder run the following commands.

```sh
npm ci
npm test
npm run build:wifi
node dist/wifi/server.cjs
```

Open [Clover Bay](http://localhost:8097/?bay=1) or [the main island](http://localhost:8097/). The server binds to `0.0.0.0` for play on a trusted local network. Set `PORT` to change the port or `MOSSLIGHT_LOCAL=1` for loopback only. Keep the port off the public internet. The prebuilt Wi-Fi folder needs only Node.js. The standalone HTML plays offline without a server.

## Things to try

* **Garage** lets you spin the car on a turntable. Combine a Tourer, Camper, Pickup or Coupe with eight paints. Select **My Bay car** to copy your favorite design to the car you are driving in Mosslight. Only the driver can change a shared car.
* **Map** lets you place a pin, find your parked car, travel to five landmarks and the ferry pier, and see your stamps, deliveries and circuit wins. **Cruise** follows the highlighted road to a destination. Take over with steering, brake or drift. A pin off the road may need a final stretch on foot.
* **Island post** has a berry pie delivery, a duck taxi and a mountain airmail run. Honk at the ducklings. Fly a dragon through the gold rings in order and watch the altitude arrows on the way to Snowdrop Lodge.
* **Free roam** has twelve stamps, two jump ramps, wandering cars that answer your horn, a seaside village, an orchard, a windmill and a snowy pass. Each new stamp fills the boost meter.
* **Races** have three circuits, one or two laps and ten gates per lap. Finish ahead of Pip, Mochi and Basil. Easy helps steer when you accelerate. Pro uses manual steering. Draft close behind a rival or drift through a bend to refill boost. Reset returns you to the last gate while the clock keeps running.
* **Race my best** plays back the fastest drive for that circuit, lap count and difficulty. Each gate shows your time difference. A negative number means you are ahead. Runs over three minutes keep their times without a recording.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Drive, walk or fly | WASD or arrows | Left stick and pedals |
| Look or zoom | Drag, wheel, J or L | Swipe or pinch |
| Camera distance | Z | Camera |
| Boost, drift, reset | Shift, Space, Q | Lightning, Drift, reset arrow |
| Cruise, horn | R, H | Speedometer, horn |
| Exit, board, ride | E or V | Exit, Drive or Ride |
| Garage, map, ferry | G, M, I | Garage, map, Mosslight |
| Start a race while driving | F | Race |
| Jump, run or glide on foot | Space, Shift, hold Space | Jump, sprint, hold Jump |
| Wings, dragon, dash | F, T, B | Fly, dragon, Boost |
| Climb or descend | Space, Q | Up or down |
| Pause or resume | Escape | Pause or settings |

## Graphics and saves

Use **Settings** in the bay or **Graphics** in the mainland journal. Your choice follows you between destinations. The arena calls Lite **Performance**. Its quick toggle cycles through Auto, High and Performance. Select Balanced from the journal or in the bay. Auto adjusts resolution while moving. High adds a miniature focus effect and soft shadows. Balanced reduces detail and shadow resolution. Lite removes the scenery shadow pass and reduces foliage, mesh detail and resolution. The tiers share collision geometry and race physics. Golden hour and the frame rate display are available in the bay.

On Wi-Fi the profile and personal recordings use browser storage under `mosslight.clover.1`. The offline ONVO preview uses its device store when available. The Bay keeps a session copy if persistent storage is blocked. Timings and recordings stay out of room messages and the island save. File, localhost and LAN addresses can have separate saves.

## Integration notes

The island retains ownership of its game loop and WebGL canvas. `mosslight/clover/visit.js` handles transitions, input, menus, pause, rendering and device preferences. The bay frees its rendering resources and yields to the arena when the host changes modes. It rebuilds the scene at the guest's saved pose when the room returns.

The shared garage uses one optional integer `skin = model * 8 + paint` on a mainland fleet entry. An absent value uses that slot's default. Existing saves remain readable. The island host validates paint changes. The shared chassis still handles pitch, steering, axle loads and airborne suspension. The bay provides its own height field to the existing vehicle, actor and dragon systems.

The existing room interface supports up to eight people in local free roam. `convoy.js` carries replaceable poses on `bay`, plus directed requests for rides, exits and horns. Leaving, disconnecting or changing mode releases passengers. Racing is local. The three rivals use sampled poses, and a time trial reads a private recording. A race sends only an away marker. No hosted race service, new SDK login or remote score submission is included.

`npm run build` emits the platform bundle and cover under `dist`. Static CSS and shader text use lossless compression. Static WebP artwork and fonts use a compact binary encoding. The build retains the 1,500,000-byte game limit, the JSON limit and the check against bundling a platform client. `npm run build:solo` uses the project's `onvo/preview` package when run in the full workspace.

## Verification

The downloadable source includes a rendered offline player in `wifi/solo-player.html`. This lets `npm run build:solo` rebuild the standalone game without the surrounding creator workspace. To refresh that player in the full workspace, run `npm run build` and `node wifi/preview.mjs --export-player`. Copy `dist/solo-player.html` to `wifi/solo-player.html` in the standalone export only.

Run the following from the package directory after installing dependencies. For the browser checks, install Playwright Chromium with `npx playwright install chromium` or set `CHROME` to a compatible executable.

```sh
npm test
npm run test:clover-render
npm run test:clover
npm run test:clover-mobile
npm run test:clover-room
npm run test:clover-offline
node test/clover-settings.mjs
node test/clover-settings.mjs --offline
```

The room check uses two browser sessions. The renderer test compares identical views across quality tiers, revisits the bay and verifies resource cleanup. The browser checks run the actual game with keyboard and touch input. Optional `ONVO_GAME_CAPTURES` saves screenshots to a directory. `node test/clover-card.mjs` renders the journal card directly from the village scene.

The terrain, village and original Tourer are adapted from [Inch Away](https://github.com/EKKOLearnAI/inch-away) by EKKOLearnAI at revision `8c9f163`. See [the MIT notice](mosslight/clover/Inch-Away-LICENSE.txt). Third-party notices ship with the game.
