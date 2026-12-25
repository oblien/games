# assets.js — files inside the package

Loads models, textures, images, JSON and raw bytes in ONVO's sandboxed frame, where only `fetch('./plain/string')` works and
three's own loaders fail. Also gives captured code a working `localStorage`.

## Example

```js
import { createAssets, installStorageShim } from '../../../shared/assets.js';

const assets = createAssets({
  base: './assets/',
  onProgress: (p) => (bar.style.transform = `scaleX(${p.ratio})`),
});
await assets.preload([
  'hero.glb',
  'level.json',
  { path: 'grass.webp', as: 'texture', repeat: 8 },
  { path: 'grass_n.webp', as: 'texture', srgb: false, repeat: 8 },
  { path: 'hit.mp3', as: 'bytes' },
]);

const hero = assets.clone(assets.get('hero.glb'));   // own skeleton, shared geometry
scene.add(hero.scene);
const animator = createAnimator(hero.scene, hero.animations);   // from gfx.js
```

2D games: `createAssets2D` has the same API without `texture`, `glb`, `clone`, and keeps three.js out of the bundle.

## API

`createAssets(options)` / `createAssets2D(options)`

| Option | Default | |
| --- | --- | --- |
| `base` | `''` | put in front of bare paths. Paths that start with `./`, `../`, `/` or a scheme are used as they are |
| `onProgress(p)` | – | `{ ratio, loaded, total, done, count, path }`. `ratio` never goes back and reaches 1 only when everything is decoded |
| `sizes` | – | `{ 'hero.glb': 812345 }` for exact totals from the first frame |
| `maxTextureSize` | 0 | shrink larger images while decoding, e.g. `isPhone() ? 1024 : 0` |
| `embedded` | – | files bundled into the script: `{ 'hero.glb': dataUrl, 'level.json': text, 'x.bin': Uint8Array }`. The only way in the `script` format |
| `retries`, `concurrency` | 1, 6 | |

| Method | Returns |
| --- | --- |
| `bytes(path)` | `ArrayBuffer`, shared: copy before changing. Use it for `audio.decodeAudioData(bytes.slice(0))` |
| `text(path)`, `json(path)` | |
| `url(path)` | `blob:` URL, `data:` URL where blobs are refused. For `<img>`, `<audio>`, CSS |
| `image(path)` | `ImageBitmap` or `HTMLImageElement`, ready for `drawImage` |
| `texture(path, { srgb, repeat, anisotropy, flipY, mipmaps, pixelated })` | `THREE.Texture`. `srgb: false` for normal / roughness / height maps, `flipY: false` with glTF UVs |
| `glb(path, { shadows })` | `{ scene, animations }`. `.gltf` with files next to it works too |
| `clone(gltf, { materials })` | `{ scene, animations }` with its own skeleton. `materials: true` to recolour one instance |
| `preload(list, listener?)` | values by path. Strings pick the loader by extension, `{ path, as, optional, …options }` chooses it |
| `get(path, as?)` | value that already finished loading, throws otherwise |
| `dispose()` | frees textures, models, bitmaps, URLs |

Repeated calls share one download. A failed load is retried once, then rejects with the path and the reason, and can be called again.

Without a loader object: `decodeImage(bytes, mime, { flip, maxSize })`, `decodeDataUrl(url)` → `{ mime, bytes }`, `encodeDataUrl(bytes, mime)`,
`mimeType(path)`.

Works out of the box: PNG, JPEG, WebP, AVIF, SVG, quantised and **meshopt**-compressed GLB. Optional, html format only:

- `await useKTX2(assets, renderer, './assets/basis/')` with `basis_transcoder.js` and `.wasm` from `three/examples/jsm/libs/basis`
- `await useDraco(assets, './assets/draco/')` with `draco_wasm_wrapper.js` and `draco_decoder.wasm` from `three/examples/jsm/libs/draco/gltf`

Prefer converting once: `npx gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024`.

`installStorageShim(game, { key, delay, wait })` → `{ ready, local, session, flush(), uninstall() }`

Replaces `window.localStorage` and `sessionStorage` (also property access like `localStorage.best = 3`) and makes `document.cookie` harmless.
Values are saved as one document in `game.storage`, 0.8 s after the last change and when the page is hidden.

```js
export function mount(root, game) {
  const storage = installStorageShim(game);               // first line, before any captured module runs
  storage.ready.then(() => startOriginalGame(root));      // saved values are in place now
  return handlers;
}
```

## Pitfalls

- `ready` never rejects and waits at most `wait` (4 s). It gives `{ persisted: false }` when saved values could not be read: then nothing is saved
  in this session, because a game that started without its values would write defaults over real progress. Start the game after `ready`.
- 124 KB in total: larger data stays in memory, prints one warning, and is saved again once it is smaller.
- A captured module that reads `localStorage` while it is imported must be imported dynamically, after `installStorageShim`.
- File names are case-sensitive in the package, unlike on some development machines.
- Shared results: two calls of `texture('a.webp')` give the same object. `clone()` it before changing `repeat`.
- In the `script` format nothing can be fetched and WebAssembly is refused, so embedded GLBs must not use meshopt or Draco.
