p = '/home/games/online/games/posljednji-junak-3d/docs/CODEMAP.md'
s = open(p, encoding='utf8').read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)
r("Evidence scripts: `S/work/posljednji-junak-3d/scripts/` (throwaway, not game code).", "Evidence scripts: `S/work/posljednji-junak-3d/scripts/` (throwaway, not game code). `lift/` and `baked-rocks.json` lie next to that folder.")
r("(L31752-39603, 272 KB formatted)", "(L31682-39592, 273 KB formatted)")
r("- Between them sit three.js r180 (L11043-31751,", """- **The lift is already tried.** `S/work/posljednji-junak-3d/lift/{sim,view,entry}.mjs` are exactly these ranges as ES modules on npm three 0.180.
  Compared with the untouched bundle on missions 1 and 18 (240 steps, 4 compared frames each): same geometry hash, draw calls, triangles and state hash.
  707 KB minified with three, the rules alone 77 KB. **Start from these files.** `scripts/lift.mjs` writes and compares them again.
- Between them sit three.js r180 (L10263-31681,""")
r("| L10011-11042 | 2D renderer | drop |", "| L10011-10262 | 2D renderer | drop |")
r("| L11043-31751 | three.js r180 | npm `three` |", "| L10263-31681 | three.js r180 | npm `three` 0.180 |")
r("| **L31752-39603** |", "| **L31682-39592** |")
r("| L39604-42140 | event sounds, input, menus, HUD, main loop | reference only |", """| L39593-42140 | 2D/3D chooser, event sounds, input, menus, HUD, main loop | reference only |

What the ranges miss when cut out (checked with TypeScript): the rules only the lazy helper `G`. The renderer `G`, three.js, 30 names from the rules
(`_e Te F ge ut be ft Xt Zn Ur In ps zl So Xf Gf qc Bt zf Bn _a ud` and the module starters `mt un bi Zl Hr ya Xr Vo`) and four stubs: `ir`, `wc`, `_f`, `Af` (a canvas).

three.js names in the renderer: `B` Vector3, `At` Vector2, `Gt` Vector4, `Rt` Matrix4, `si` Quaternion, `$i` Euler, `On` BufferGeometry, `Ud` InstancedBufferGeometry,
`Hs` PlaneGeometry, `xn` Float32BufferAttribute, `Cs` Uint8BufferAttribute, `Us` InstancedBufferAttribute, `fn` Mesh, `al` InstancedMesh, `vn` ShaderMaterial, `ks` Scene,
`Fa` OrthographicCamera, `v0` WebGLRenderer, `Ui` WebGLRenderTarget, `$s` CanvasTexture, `Ba` DataTexture, `Bs` DepthTexture, `wn` DoubleSide, `$d` AdditiveBlending,
`ta` NormalBlending, `Mr` ClampToEdgeWrapping, `Ua` RepeatWrapping, `kn` LinearFilter, `Hi` LinearMipmapLinearFilter, `Jd` LessEqualCompare, `Na` DynamicDrawUsage.""")
r("night 0-0.8), endless,", "night 0.02-0.91), endless,")
r("12 gifts, 6 fusions", "13 gifts, 6 fusions")
r("My 25-line bot in `scripts/proto4.mjs` is a usable start.", "The small bot in `scripts/proto4.mjs` is a usable start.")
r("Adaptive resolution `_0` L32913 is the only quality control today.", "Adaptive resolution `_0` L32913 is the only quality control today. Its floor is 1.12 MP, a phone draws 0.74 MP, so on phones it does nothing.")
r("| No workers, wasm, eval, `Request` objects, remote URLs | - | nothing to do. 28 files |", "| No workers, wasm, eval, `Request` objects or remote URLs, neither in the game code nor in its three.js (searched) | - | nothing to do. 30 files |")
r("median 3-5 ms, longest 160 ms (600 ms on mission 2, split `FM` L37224). Mesh and triangle totals stay within 1 %.", "median 3-5 ms, longest about 160 ms, except two in `FM` L37224 on mission 2 (650 and 236 ms, split them).")
r("- Rules, 4 heroes, whole missions: about 12 ms CPU per simulated second at 60 Hz. Grows linearly with enemies.", "- Rules, 4 heroes, whole missions: 12-21 ms CPU per simulated second at 60 Hz (two runs). One step with 35 / 100 / 250 enemies: 0.8 / 1.6 / 4.5 ms.")
r("## 12. Is the sim separable? Yes, tested\n", "## 12. Is the sim separable? Yes, tested\n\nAll runs use the full collider lists (see the trap in 14.A).\n")
r("| 23 of 24 won, no errors |", "| 24 of 24 won, no errors. Elite 24, story and endless end in defeat |")
r("| Same seed twice, 40 s | identical state |", "| Same seed twice, one whole mission | identical state |")
r("| 24 / 23 / 23 / 24 won. Bots parry less at 30 Hz (1.7 against 2.6-2.9 per run) |", "| 24 / 23 / 22 / 22 won. Bots parry less at 30 Hz (1.9 against 2.7-3.6 per run) |")
r("| 4 heroes: median 160-360, max 600 characters. 80 enemies 1,284, 120 enemies 1,832 |", "| 4 heroes: median 136-352, max 600 characters. 80 enemies 1,284, 120 enemies 1,832 |")
r("| Four heroes in one picture (`contract.mjs`) | draws without errors |", """| Four heroes in one picture (`contract.mjs`) | draws without errors |
| Lifted ranges on npm three against the original (`lift.mjs`) | identical geometry, draw calls, triangles, state |
| Map built in slices on two clients (`sliceorder.mjs`) | identical bytes. The original one-block build differs slightly |""")
r("four competent bots finish a mission in **16-45 s**", "four competent bots finish a mission in **16-47 s**")
a = s.index("**A. Lift.**"); b = s.index("**B. Split world and heroes")
s = s[:a] + """**A. Lift.** Start from `lift/sim.mjs` and `lift/view.mjs` (section 0), split them into files, rename while reading, keep the comparison in `lift.mjs` as the regression test.

**Trap: two VIEW modules change the rules.** `Om` L37706 adds 7-14 colliders to EVERY mission (placement loop at L37888), `cc` L36334 adds 16 more to mission 2.
A host that skips the view plays on maps with missing walls. Move both into `missions.js`. They need `Te`, the road distance `ef`, the river line `O0` L36794 and their tables.
The complete list is `S/work/posljednji-junak-3d/baked-rocks.json` (24 missions, 34 KB, the same on every run).
Keep ONE rock object per collider for both sides: the view finds its special buildings in the maps `Gm` and `ro`, keyed by that object.

""" + s[b:]
r("so cap living enemies near 90 or send halves in turn.", "reached at about 110 enemies: cap living enemies near 100 or send halves in turn.")
r("In `$3` everything up to the `Gv(...)` call changes only the hero: run it at once on the player's own machine.", "In `$3` everything up to the `Gv(...)` call changes only the hero, with two exceptions: the rally (damage in `Nc`, hero power in `Zc`)\nand gear 2, which pulls all stars on a dash. Take those out, then run this part at once on the player's own machine.")
r("on touches others: host only. Move the rally damage out of `Nc` first. Show swing,", "on touches others: host only. Show swing,")
r("Same order on every client gives the same picture.", "The same order gives byte-identical maps on every client (tested), so always use the queue and never the one-block build beside it.")
r("No real browser or GPU run (the test tools were not ready). Looks are judged from the two screenshots. Real frame times", "No real browser or GPU run: the shared browser tools were still being written while I worked. Looks are judged from screenshots, sounds from the code that plays them.\nSnapshot sizes are computed from a byte layout, no network code was run. Real frame times")
open(p, 'w', encoding='utf8').write(s)
