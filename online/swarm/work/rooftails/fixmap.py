import sys
p=sys.argv[1]; t=open(p,encoding='utf8').read()
def r(a,b):
    global t
    n=t.count(a)
    if n!=1: sys.exit('expected 1 match, got %d: %s'%(n,a[:90]))
    t=t.replace(a,b)
r("38/38 tests pass in 1.3 s without a DOM [ran]","38/38 tests pass without a DOM [ran]")
r("Props can be isolated and baked to one geometry each, and the shader accepts that unchanged (section 6).","Props can be isolated and baked to one geometry each, and the shader's custom attributes fit that (names checked, not drawn; section 6).")
r("Noise, 36-tile sign atlas, light volume","Noise, 35-tile sign atlas, light volume")
r("| `profile.js` | 204 | Private stats, room coats, rate limiter | Keep nearly as is |\n","""| `profile.js` | 204 | Private stats, room coats, rate limiter | Keep nearly as is |

Usable unchanged: `random clamp mix dist turn` (`district.js`), `stickVector` (`controls.js:4`), `traceCamera` (`view.js:70`, needs only `blocked`), `drizzle` (`view.js:7`), `patina` (`ink.js:5`).

### Assets

There is **no model, texture, font or audio file**, and nothing is loaded at run time.

| Asset | What | Loaded | Quality | Reuse |
| --- | --- | --- | --- | --- |
| `art/cover.jpg` | Listing cover, 1600 x 900, 509 KB | copied to `dist/` by `build.mjs` | good | Market until recaptured; village needs its own |
| `art/{hiding,mobile,online}.jpg` | Phone captures, 390 x 844, 59-75 KB | docs only | blocky low tier | No |
| `art/{landscape,rounds,lantern,party}.jpg` | Captures, 844 x 390 and 984 x 622, 49-134 KB | docs only | current look | No |
| `patina()` `ink.js:5` | 512 px noise texture | computed at mount | good | Both packs |
| `decalAtlas()` `ink.js:79` | 2048 px canvas, 35 signs and panels | drawn at mount | good, but text uses device fonts | Market |
| `radiance()` `ink.js:388` | 112 x 36 x 112 RGBA light volume, 1.8 MB | computed at mount | good, the market's signature | Both, for lamp-lit rooms |
| `occlusion()` `render.js:334` | 1024 px contact-shade canvas | drawn at mount | fair | Fixed architecture only |
| Cat rig `cat.js:9` | 87 primitives | re-emitted every frame | good silhouette, far too heavy | Rebuild |
| Icons `interface.js:16` | inline SVG | in the bundle | good | Yes |
| `dist/game.js` | 600 KB bundle, three.js included | `script` package | | |

Village sources and spare GLB props are in section 9.
""")
r("The cat is about 0.65 m tall, so barrels (0.73 m) and chairs are bigger than the character and a 4 m room feels large.","The drawn cat is 0.73 m tall at the ears, 0.46 m wide and 1.34 m long with its tail [ran], but collides as a 0.205 m circle 0.42 m high. A Katun barrel (0.73 m) is as tall as the cat.")
r("Remove: `reconcile` when the seat leaves.","Remove: `reconcile` when the seat leaves. Move: `locomotion` -> `move` (`district.js:282`). Animate: `cat()` re-emits every ellipsoid each frame from velocity, `gait`, `flying`, `stun` and `search`; there is no skeleton and no clip.")
r("**Audio**: 13 synth cues and a rain loop.","**Audio**: 14 synth cue names and a rain loop.")
r("shares up to ~6 pool draws, +1 shadow","3 shared pools (fur, ear, tube) + blob shadow")
r("- Building the town takes about 0.5 s on this server with the canvas atlas stubbed out; `patina` alone is about 0.15 s. Allow several seconds on a phone [est]: load behind a progress bar and build only the chosen pack.","- **Startup hotspot**: building the town took 0.5 s on one run and 3.3 s on another while the server was busier, with the canvas atlas stubbed out. In a CPU profile `radiance` was 68 % of it and `patina` 16 % [ran]. Allow several seconds on a phone [est]: bake the light volume at build time, show progress, build only the chosen pack.")
r("2. On reduced quality scenery switches to the `quick` material (`view.js:357`); pool meshes have no such variant [ran].","2. On reduced quality, while the camera moves, scenery switches to the `quick` material (`view.js:357`); pool meshes have no such variant [ran].")
r("freezes the town image while the camera rests on slow devices.","freezes the town image after 3 still frames on slow devices with a buffer under 900k pixels.")
r("**Baking works without shader edits**: `tint`","**Baking a prop should need no shader edit**: `tint`")
r("[ran: attributes match; not yet drawn in a browser].","[ran: attribute names match; not drawn in a browser]. Tell 5 does need one: an object-space pattern coordinate.")
r("A checkpoint also costs one event. Seat schema maximum is 16.","A checkpoint also costs one event. Seat schema maximum is 16; `onvo.json` says 8 today. There is no `openRoom()` call, so the brief's Play with friends button is missing.")
r("| Reference apps use top-level","| Draco and meshopt GLBs need wasm, which `script` format blocks | Decode at build time, ship plain GLB |\n| 256 files or 250 MiB per package | Not close: 2 files today. One baked kit file per pack keeps it that way |\n| Reference apps use top-level")
r("see `codemap/katun-props.jpg` and `codemap/junak-props.jpg`.","see the contact sheets `S/work/rooftails/katun-props.jpg` and `junak-small.jpg`.")
r("do everything except the export.","do everything except the export (`junak-props.mjs` writes the `junak-lib.gen.mjs` that `junak-small.mjs` reads).")
r("- Nothing was rendered in a browser: the shared testkit was still being written.","- Nothing was rendered in a browser. The shared testkit did not exist when this study started; its files appeared during it and were not used.")
r("- Triangle and density targets are suggestions, not measurements.","- Triangle and density targets are suggestions, not measurements.\n- 31 of 69 Junak functions gave no geometry with generic arguments, and its rock `ci` came out broken, so it is not listed above.")
open(p,'w',encoding='utf8').write(t); print('edited')
