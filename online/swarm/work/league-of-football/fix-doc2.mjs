import fs from 'node:fs'; const F = '/home/games/online/games/league-of-football/docs/CODEMAP.md'; let s = fs.readFileSync(F, 'utf8');
const one = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) { console.log('NOT APPLIED', n, a.slice(0, 90)); return; } s = s.replace(a, () => b); };
const section = (from, to, body) => { const i = s.indexOf('\n## ' + from), j = s.indexOf('\n## ' + to); if (i < 0 || j < i) { console.log('NO SECTION', from); return; } s = s.slice(0, i) + '\n' + body.trim() + '\n' + s.slice(j); };
one(`Labels: **[ran]** = I executed it in Node and saw the result. **[read]** = read in the code. **[est]** = estimate.
Nothing was run in a browser: the shared library and the test kit did not exist on disk yet. No GPU numbers here are measured.`,
`Labels: **[ran]** = I executed it in Node and saw the result. **[browser]** = seen in Chromium through the test kit. **[read]** = read in the code. **[est]** = estimate.
The shared library was still being written (no \`net.js\`, \`interp.js\` or \`pack.js\` on disk), so section 12 names roles, not its API. GPU time is not measured anywhere.`);
section('10. What breaks', '11. The lost', `
## 10. What breaks in the ONVO sandbox, and the fix

I loaded the game through ONVO's real packaging code (\`S/onvo-pin/packages/onvo/player/html.js\`) in an opaque iframe with its CSP and fixed one failure at a time. **[browser]** This is the real order:

| # | What happens | Where | Fix |
|---|---|---|---|
| 1 | Nothing starts: the import map targets are not mapped, the CSP blocks \`three\` | \`index.html:11\` | bundle with esbuild (whole game: 1.12 MB minified, 323 KB gzip, no eval, Function, Worker or wasm in it) |
| 2 | **Stuck on the loading screen**: \`TypeError: Failed to construct 'URL'\`. In a bundle \`import.meta.url\` is a blob URL | \`vendor/motionbricks/index.mjs\` lines 2270 and 2278, runs at import | delete the worker URL lines, the worker is never used |
| 3 | **Stuck on the loading screen**: \`SecurityError\` from \`localStorage\`. The default parameter is evaluated outside the \`try\` | \`characters.js:50\` called at \`main.js:914\`; same pattern in \`characters.js:61\` and the tutorial helpers | pass the storage in, use \`game.storage\` |
| 4 | Boots, but **heroes are stand-in bodies**: three's FileLoader calls \`new Request(url)\`, ONVO maps only string \`fetch\` | \`main.js:1029 loadHeroGltf\` | \`fetch('./assets/x.glb')\`, then \`parseAsync\` (shared \`assets.js\`) |
| 5 | **Broken posters in hero select**: \`<img src>\` written with \`innerHTML\` is not mapped | \`main.js:1648\` | create the element and set \`.src\` |

After fixes 1 to 4 the captured game reports "Ready" in the sandbox, with only the posters broken. \`build-steps.mjs\` makes exactly these patches, so the team can have the offline original inside ONVO as a visual baseline in minutes.

Not fatal at boot, still to fix:

| What | Where | Fix |
|---|---|---|
| Splat: dynamic import of \`/vendor/...\`, workers, wasm, second WebGL context. Fails silently, the panorama stays | \`atlasSplatBackdrop.js:12\` | drop |
| The match freezes when the host's tab is hidden | \`main.js:8581 setAnimationLoop\` | the sim runs in the shared \`net.js\` loop, not in the frame loop |
| Room link, team link, clipboard invite, \`window.mindblown\` | \`main.js:81-109\`, \`main.js:1527 copyInviteLink\` | \`game.openRoom()\` |
| \`env(safe-area-inset-*)\` does not know ONVO's top bar, the scoreboard would sit under it | \`index.html:135\` | CSS variables from \`viewport.insets\` |
| Pointer lock needs the manifest flag, its rejected promise is not caught | \`main.js:5837\` | drop first person, or set \`pointer_lock\` |
| \`style.backgroundImage\` with an asset path set at runtime would not be mapped (not used today) | - | keep asset URLs in the stylesheet |

Works unchanged: \`TextureLoader\` by relative URL (it sets \`img.src\`), CSS images, string \`fetch\` for clips and audio, WebAudio, the file count.

**three.js version**: the game ships r168, the shared packages have r180. All 20 shader hooks still find their anchors in r180, and stadium and heroes construct with the same draw counts. **[ran]** So use the shared three, one copy only. GLSL compilation on r180 is not verified.
`);
section('14. Cost', '15. Suggested', `
## 14. Cost

| Item | Draw calls | Triangles | Source |
|---|---|---|---|
| **Original match, 6 avatars, 1440x900, no splat, shadow pass included** | **97 median, 103 max** | **92,000** | **[browser]** |
| The same just after an ultimate | 109 median, 140 max | 98,000 max | **[browser]** |
| Stadium with panorama (static meshes already merged) | 44 | 7,500 | **[ran]** scene graph built in Node |
| One hero: body, outline, shadow proxy, rings, marker, badge | 8 + 1 in the shadow pass | 13,150 | **[ran]** |
| VFX idle / clash + ultimate together | 0 / 57, all transparent | 0 / 5,800 | **[ran]** |
| **Online match with 8 avatars** | **about 115, peak about 160** | **about 118,000** | **[est]** from the rows above |

- **CPU hotspot: animation.** Script time per frame is 1.8 ms (\`tick\`) + 1.7 ms (\`render\`) with 6 avatars on this busy server **[browser]**. In Node, 8 heroes cost 0.4 ms (blending) + 1.5 ms (retarget and overlays) **[ran]**. Expect 5 to 10 ms on a mid phone **[est]**. Update distant and off-screen avatars at half rate, or bake the clips (section 16).
- **Sim**: 0.05 to 0.08 ms per tick, irrelevant.
- **GPU**: 3 point lights are always on (at intensity 0) to avoid shader recompiles, so every lit pixel pays for them. Leave them out on low quality from the start. Additive full-screen effects are the overdraw risk. No post-processing in the original, one 1024 shadow map.
- **Boot**: 5.2 s from navigation to a ready game on this busy server, files served locally **[browser]**. Stadium 0.3 s, VFX 0.15 s, first hero 0.25 s of script time **[ran]**. Recolour kits at build time, show progress.
- Cheap win: rings, marker and badge of all avatars as instances, 40 calls down to about 4.
- \`stadium.update\` runs twice per frame (tick and render). Dead code: \`shockwaves\`, \`kickArcs\`, \`goalBursts\`, \`computeFirstPersonCameraPose\`.
`);
one('- Architecture, crowd tiers, floodlights and city are crisp and in proportion. It looks clearly better than the shipped panorama.', '- Architecture, crowd tiers, floodlights and city are crisp and in proportion. The shipped panorama looks stretched and blurry behind the goal (`original-no-splat.jpg` in the same folder, a real frame **[browser]**).');
const i16 = s.indexOf('\n## 16. Reproduce'); s = s.slice(0, i16) + `
## 16. Where this meets DESIGN.md

\`docs/DESIGN.md\` was written in parallel by the designer. Facts from the code that touch it:

- **Jump ball at the first kickoff**: with mirrored starting spots the same side always wins it between bots (section 13). Offset the spots or the drop at random.
- **FROST DASH 7.5 m in 0.6 s**: impossible with a velocity burst, it needs the dash state. The same goes for every dash, slide and hop.
- **Keeper gloves**: no need to invent spheres, \`goalkeeperAI.js:840 synthesizeTestGlovesFromRig\` delivers gloves that already work with the contact code.
- **Clips baked to the 24-joint skeleton at build time**: realistic, the original blender and rig run in plain Node **[ran]**. It removes the CPU hotspot. The procedural overlays (keeper dive, jump tuck, casting, first-person arms) are not clips and need a replacement.
- **\`motionbricks\` can only go together with the original blender and rig**: both import the skeleton from it, after bundling it is 59 KB.
- **Far background**: use the baked splat strip instead of the shipped panorama.

## 17. Reproduce the checks

All in \`S/work/league-of-football/\`. Build with \`node build.mjs <entry> <out>\`, then \`node <out>\`:
\`poc-sim.src.mjs\` (headless match, argument \`run\`), \`sym2.src.mjs\` (symmetry), \`checks.src.mjs\` (dash, ultimates, plans), \`scene.src.mjs\` (draw calls, hero CPU), \`r180.src.mjs\` (shader anchors; \`build180.mjs\` for three 0.180).
Run directly: \`bake-splat.mjs\`, \`assets.mjs\`, \`build-steps.mjs\` then \`browser-check.mjs sandbox\`, \`browser-check.mjs measure\`.
The PoC proves feasibility and exposes traps. It is not tuned and not game code (no skills, ultimates, jumps, headers or shields in it).

**Not verified**: a real ONVO room, GPU frame time, shader compilation on r180, rendering inside the sandbox (that run had drawing switched off), the look of the baked strip in 3D, phone performance.
`; one('should be', 'should be') ; fs.writeFileSync(F, s);
