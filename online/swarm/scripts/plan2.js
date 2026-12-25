export const meta = {
  name: 'wave2-plans',
  description: 'Prove the core mechanic of each remaining game in a cheap prototype, then write its build plan and skeleton',
  phases: [{ title: 'Plan', detail: 'one technical director per game' }],
}
const S = '/tmp/claude-0/s/473610495019/scratchpad'
const PLAN = {
  type: 'object',
  required: ['id', 'title', 'pitch', 'strategy', 'format', 'capacity', 'packages', 'integration', 'risks', 'acceptance', 'proof', 'confidence'],
  properties: {
    id: { type: 'string' }, title: { type: 'string' }, pitch: { type: 'string' },
    strategy: { type: 'string', description: 'How the original code and assets are used. 2-5 sentences.' },
    format: { type: 'string', enum: ['html', 'script'] },
    capacity: { type: 'integer', minimum: 2, maximum: 16 },
    proof: { type: 'string', description: 'what the prototype showed, with numbers, and whether the main idea or the fallback was chosen' },
    confidence: { type: 'number', description: '0 to 1: how likely this becomes a game friends play for an hour if five engineers build it for two hours' },
    packages: {
      type: 'array', minItems: 3, maxItems: 5,
      items: {
        type: 'object', required: ['key', 'title', 'files', 'brief'],
        properties: {
          key: { type: 'string' }, title: { type: 'string' },
          files: { type: 'array', items: { type: 'string' }, description: 'paths/globs relative to the game folder that ONLY this package writes' },
          brief: { type: 'string', description: 'Complete, self-contained instructions: what to build, interfaces to honour, assets to use, tests to write, done criteria' },
        },
      },
    },
    integration: { type: 'string' },
    risks: { type: 'array', items: { type: 'string' } },
    acceptance: { type: 'array', items: { type: 'string' }, description: 'Checkable statements a tester can verify in a real room' },
  },
}
const plans = await parallel(args.games.map((g) => () => agent(`Read ${S}/swarm/BRIEF.md completely first. It is binding (safety, platform limits, quality bar, folder layout, order of work).
GAME: \`${g.id}\`. Your folder: /home/games/online/games/${g.id}/ (create it if missing). Original sources, read-only: ${S}/ref/games/games/${g.id}/, screenshot ${S}/ref/games/screenshots/${g.id}.jpg.
A colleague studied it and designed the online version: ${S}/swarm/wave2/${g.id}.md. Read it fully. ${g.extra ?? ''}
The owner's words: "any game not complete or not online we pivot it to become online, all games not ready must be ready", "i want imprissive game, the gameplay content must be rich, perfect, focus in core".
Look at one or two finished plans of other teams as examples of the expected depth: /home/games/online/games/archery/docs/PLAN.md, /home/games/online/games/rainbow-mower/docs/PLAN.md.

YOUR ROLE: technical director.
1. PROVE THE CORE FIRST. Write the smallest headless simulation of the one mechanic everything depends on (fixed step, seeded, bots with simple but human-like mistakes and reaction times) and measure what the design promises: how often players affect each other, length of rounds, how often the lead changes, whether skill matters, how long anybody waits. Judge feel questions with a grey-box page only when Node cannot answer them. If the idea does not hold, change it or take the fallback now. Be a skeptic, not a fan.
2. Write docs/DESIGN.md (the version to build, concrete tables with numbers, at most 350 lines), docs/CODEMAP.md (what is taken from the original and where it is, only what engineers need) and docs/PLAN.md: must / should / could, architecture, module list with paths, interfaces between modules (signatures, state, snapshot layout with bytes, actions, events, checkpoint below 8 KB), mapping on shared/net.js, asset list with sources and size budget, performance budget, test plan.
3. Create the skeleton so that every package can start at the same moment: onvo.json, package.json, build.mjs, contract modules with real content (protocol, tables, types), the proven simulation core as the start of src/sim, a main.js that builds and runs with grey boxes. Start from /home/games/online/shared/example/ and the guides in /home/games/online/shared/docs.
4. Return the structured plan. Packages: 3 to 5, no overlapping files, each brief self-contained. One package is the core (rules, net, bots, tests). Name what the integrator must wire.

This computer is busy with twelve other games: at most three browser runs in total, Node for everything else, no Blender now. Aim to finish within 60 minutes. Save early.
No real people, teams, brands or logos in anything that ships, even if the original has them: replace them with original characters. If the licence of the original is not known, write that under risks.`,
  { label: 'plan2:' + g.id, phase: 'Plan', schema: PLAN })))
return plans.map((p, i) => p ?? { id: args.games[i].id, failed: true })
