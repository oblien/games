export const meta = {
  name: 'design-online-games',
  description: 'Study each game, design its online version and produce a buildable plan with parallel work packages',
  phases: [
    { title: 'Study', detail: 'per game: code map + online game design, in parallel' },
    { title: 'Plan', detail: 'per game: technical director critiques, cuts and writes the build plan + skeleton' },
  ],
}
const S = '/tmp/claude-0/s/473610495019/scratchpad'
const PLAN = {
  type: 'object',
  required: ['id', 'title', 'pitch', 'strategy', 'format', 'capacity', 'packages', 'integration', 'risks', 'acceptance'],
  properties: {
    id: { type: 'string' }, title: { type: 'string' }, pitch: { type: 'string' },
    strategy: { type: 'string', description: 'How the original code/assets are used: wrap, extract, keep renderer, rebuild. 2-5 sentences.' },
    format: { type: 'string', enum: ['html', 'script'] },
    capacity: { type: 'integer', minimum: 2, maximum: 16 },
    packages: {
      type: 'array', minItems: 3, maxItems: 5,
      items: {
        type: 'object', required: ['key', 'title', 'files', 'brief'],
        properties: {
          key: { type: 'string', description: 'short slug' }, title: { type: 'string' },
          files: { type: 'array', items: { type: 'string' }, description: 'paths/globs relative to the game folder that ONLY this package writes' },
          brief: { type: 'string', description: 'Complete, self-contained instructions: what to build, interfaces to honour, assets to use, tests to write, done criteria' },
        },
      },
    },
    integration: { type: 'string', description: 'What the integrator must wire together and verify' },
    risks: { type: 'array', items: { type: 'string' } },
    acceptance: { type: 'array', items: { type: 'string' }, description: 'Checkable statements a tester can verify in a real room' },
  },
}
const NOTE = { type: 'object', required: ['summary', 'file'], properties: { summary: { type: 'string' }, file: { type: 'string' } } }

const games = args.games
const base = (g) => `Read ${S}/swarm/BRIEF.md completely first. It is binding (safety rules, platform limits, quality bar, folder layout).
GAME: ${g.title} (id \`${g.id}\`). Your folder: /home/games/online/games/${g.id}/ (create it if missing).
ORIGINAL SOURCES (read-only): ${g.src}
OWNER'S WISH AND MANAGER'S DIRECTION: ${g.wish}
`
const results = await pipeline(
  games,
  (g) => parallel([
    () => agent(`${base(g)}
YOUR ROLE: engine archaeologist. Produce the map that lets engineers who never opened this code turn it into an online game quickly.
Study the code for real (beautify minified files into ${S}/work/${g.id}/, never into the game folder). Find and document, with exact file + search anchors:
- boot flow, main loop, time step, state model (where every entity lives, its fields), input path, camera, HUD/DOM, audio, saves, randomness, AI
- how characters/objects are created, moved, animated and removed. Which functions or classes can be reused as they are
- asset table: file, what it is, size, how it is loaded, quality, reusable elsewhere?
- everything that will break in the ONVO sandbox (localStorage, fetch(Request), URL-based loaders, workers, wasm, eval, >256 files, fonts) and the concrete fix
- cost: draw calls, triangles, shadow/post passes, entity counts, obvious hotspots
- how separable the simulation is from the rendering, and whether it can run in Node
Then recommend ONE integration strategy with evidence (wrap and sync entities / extract headless sim / keep renderer+assets and write a new sim / rebuild using the art) and sketch the exact seams.
Check your claims by running small Node scripts where possible. Do not build the game. Aim for about 40 tool calls. Write docs/CODEMAP.md (dense, skimmable, no filler). Return a summary of at most 25 lines with the key facts and the recommendation.`,
      { label: `code:${g.id}`, phase: 'Study', schema: NOTE }),
    () => agent(`${base(g)}
YOUR ROLE: lead game designer for online play. Look at the screenshots (Read the jpg files), the UI strings and rules in the code, and any README. Then design the best possible ONLINE version of this game.
Quickly weigh 3 different concepts, pick the one that will make a group of friends shout and laugh, and design it completely. Keep the identity of the original. docs/DESIGN.md must contain:
1. Pitch in one sentence, player fantasy, why it is better with friends, what makes people laugh, what makes them press rematch
2. Moment-to-moment loop, match structure with timings, win conditions, comeback mechanics, how players interfere with / depend on each other
3. Modes (at least 3, one of them good with only 2 players, one that works solo with bots), maps/levels, characters/loadouts/abilities/upgrades as data tables with real numbers
4. Bots: behaviour, difficulty, readable mistakes
5. First 60 seconds storyboard for someone who opened an invite link on a phone. Onboarding without a wall of text
6. HUD and screens (lobby, round, spectate, results) as compact wireframes. Controls for desktop and touch
7. Art direction upgrade: camera, light, palette, characters, effects, animation. Sound and music list. A "juice" list tied to events
8. Late join, leaving, reconnect, host change, uneven teams, 2-player and full-room behaviour
9. Scoring, awards (funny ones too), light progression and cosmetics through game.storage
Be concrete and decisive. No filler, no "could". Aim for about 25 tool calls. Return a summary of at most 25 lines.`,
      { label: `design:${g.id}`, phase: 'Study', schema: NOTE }),
  ]),
  (notes, g) => agent(`${base(g)}
YOUR ROLE: technical director. Two colleagues wrote docs/CODEMAP.md and docs/DESIGN.md in the game folder. Read both fully, look at the code yourself where a decision depends on it, and read the shared library READMEs in /home/games/online/shared and /home/games/online/testkit if they exist yet (they are being written right now; the brief lists their contract).
Their summaries: ${JSON.stringify((notes || []).filter(Boolean).map((n) => n.summary)).slice(0, 7000)}
First be a skeptic: is this really fun with 2, 4 and ${g.max || 8} people? Does it fit the network budgets? Can 4-5 engineers working in parallel finish it to a premium level in about 75 minutes? Improve, cut or change what is weak. Depth in the core beats breadth, but the owner explicitly wants rich content.
Then write docs/PLAN.md:
- final scope as must / should / could. Architecture. The exact module list with file paths
- the interfaces between modules: function signatures, state shape, snapshot layout with byte estimates per entity count, actions, events, checkpoint content (<= 8 KB)
- how the net model maps on shared/net.js, how bots plug in, how state maps to visuals, what the HUD reads
- asset list with the source of each (library path / Blender script / CC0 / procedural) and a size budget
- performance budget (draw calls, triangles, particles, shadow and post passes) for desktop and phone
- test plan: unit tests on the rules, fake-room tests, and one real-room scenario of about a minute
Then create the skeleton so that every package can start at the same moment without waiting for another: onvo.json, package.json, build.mjs, and the contract modules with real content (src/protocol.js or similar with constants, data tables, encode/decode shapes, JSDoc types). The skeleton must be syntactically valid.
Finally return the structured plan. Packages: 3 to 5, no overlapping files, each brief self-contained (the engineer reads BRIEF, PLAN and your brief). One package is the core (rules, net, bots, tests). The others cover world/characters/effects rendering, HUD/screens/controls/audio, and content/assets as this game needs. The integrator comes after them, so also say precisely what has to be wired.`,
    { label: `plan:${g.id}`, phase: 'Plan', schema: PLAN }),
)
return results.map((r, i) => r || { id: games[i].id, failed: true })
