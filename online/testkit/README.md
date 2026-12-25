# Test kit

Everything that costs CPU waits for one of a few machine-wide slots, so many people can work at once. Keep scripts near one minute and always close what you open.

| Tool | Use |
|---|---|
| `fake-room.mjs` | ONVO room in memory with virtual time. Test all rules and netcode here first, it takes milliseconds. See `shared/docs/net.md` |
| `lab.mjs` | The real ONVO player and room worker with N Chromium players |
| `browser.mjs` | `withBrowser(fn, { seconds })`: one queued Chromium for demo pages. `shot(page, path)` |
| `cli.mjs` | `node cli.mjs shot <id> --players 2 --view desktop,phone --wait 3000 --run "js"` / `stats <id>` |
| `blender.mjs` | `node blender.mjs script.py [-- args]`: queued headless Blender |

```js
import { openLab } from '../../../testkit/lab.mjs';
const lab = await openLab({ game: 'rooftails', players: 3, view: ['desktop', 'phone'], draw: ['first', 'first', false], latency: 45, jitter: 20, seconds: 60 });
try {
  const [host, a, b] = lab.players;
  await a.until(() => window.__net?.phase === 'live');        // polls inside the game frame. window.__net exists in tests
  await a.focusGame(); await a.hold('KeyD', 500);             // real key presses
  await a.click('Start game'); await b.click(/ready/i);        // real click or tap by button name, also on pulsing buttons, fails if covered
  await a.touch([{ id: 1, x: 80, y: 600 }], 'start');         // real touches, page pixels
  await a.shot('/path/a.jpg');                                // needs draw: 'first'
  await b.drop();                                             // connection breaks, the SDK reconnects
  await host.makeHost(a); await host.leave(); await lab.addPlayer({ view: 'phone' });
  lab.assertClean();                                          // no page errors
} finally { await lab.close(); }
```
- A second listing built with `variant: 'village'` opens as `openLab({ game: 'rooftails-village' })`, also in `cli.mjs`.
- `draw: false` (default) skips all WebGL work: fastest, for logic and netcode. `'first'` allows `shot()`. Compiling a big 3D scene in software takes 5 to 20 s, so give few players `'first'`.
- There is no GPU here. Frame rates say nothing about real devices: judge `stats()` (draw calls, triangles) instead.
- Expose a small `window.__qa` object from your game when `window.__QA__` is true (teleport, skip timer, state summary). Tests become short and stable.
- Order of guests is not fixed. Use `__net.me.index`.
- "fell out of the room during start-up" means the computer was overloaded, the lab joined again. The same during a test is worth a look: `player.closes` has the reason.
- Paths of the ONVO checkout, Blender and the offline library: `local.json` (git-ignored) or `ONVO_REPO`, `BLENDER`, `GAMES_LIBRARY`.

`fakeRoom({ stall: { every: 1500, ms: 220 } })` simulates bad Wi-Fi: messages are held back and arrive all at once, so the server refuses some events. Run your round tests with it too.
