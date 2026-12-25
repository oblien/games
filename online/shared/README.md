# Shared client library

Plain ES modules bundled into each game by `build.mjs`. Nothing here talks to a network by itself: everything goes through ONVO's `game` context.

| File | Purpose | Guide |
|---|---|---|
| `net.js` `lobby.js` `interp.js` `pack.js` `rng.js` | Host-authoritative netcode, lobby and rounds, smoothing, packing, seeded random | `docs/net.md` |
| `stage.js` | All interface around the world: title, lobby, HUD, feed, results, emotes, connection states | `docs/stage.md` |
| `input.js` | Keyboard, mouse, gamepad, multitouch | `docs/input.md` |
| `audio.js` `audio-library.js` `music-engine.js` | Mixer, synthesised effects, generative music, files | `docs/audio.md` |
| `gfx.js` `assets.js` | three.js rendering helpers and package file loading | `docs/gfx.md`, `docs/assets.md` |
| `build.mjs` | Builds and checks `dist/` | below |

## build.mjs
```js
import { build, library } from '../../shared/build.mjs';
await build({
  dir: import.meta.dirname, format: 'html', entry: 'src/main.js',
  files: { 'assets/castle.glb': library('archery/assets/castle.glb'), 'assets/': 'art/export/' },
});
```
- `html` writes `dist/site/`: `index.html`, `game.js`, your files. `script` writes `dist/game.js` with imported images as data URLs.
- `src/style.css` is included automatically. `variant: 'village'` builds `dist-village/` with `manifest:` and `cover:` of its own. `__VARIANT__` and `__FORMAT__` are constants in code.
- The archive is NOT compressed for the download, so shrink textures (WebP) and meshes (meshopt) first. Note above 25 MB, refusal above 60 MB.
- Refuses platform clients, WebSocket/RTC code, machine paths, more than 256 files and bad covers.
- The page runs in an opaque origin. Load files with `fetch('./assets/x')` as a plain string.

Tests: `node --test online/shared/test/` (no browser, a few seconds).

`example/` is a complete small game built from these modules, with a real two-player test. Start there.
