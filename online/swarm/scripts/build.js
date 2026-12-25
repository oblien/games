export const meta = {
  name: 'build-online-game',
  description: 'Build one game from its plan: parallel builders, integrator, independent playtesters, fix rounds, polish, fresh verification',
  phases: [
    { title: 'Build', detail: 'work packages with separate files' },
    { title: 'Integrate', detail: 'one owner makes it run solo and online' },
    { title: 'Playtest', detail: 'three independent testers: fun, network, look and feel' },
    { title: 'Fix', detail: 'findings fixed by area' },
    { title: 'Polish', detail: 'game feel, content, presentation' },
    { title: 'Verify', detail: 'fresh acceptance run' },
  ],
}
// args: { id, title, plan, deadline: 'HH:MM', rounds?: number, note?: string }
const S = '/tmp/claude-0/s/473610495019/scratchpad'
const { id, title, plan, deadline, rounds = 3, note = '', resume = {} } = args
const DIR = '/home/games/online/games/' + id

const BUILT = {
  type: 'object', required: ['done', 'verified', 'gaps', 'requests'],
  properties: {
    done: { type: 'array', items: { type: 'string' }, description: 'what exists now, one line each' },
    verified: { type: 'array', items: { type: 'string' }, description: 'command and real result' },
    gaps: { type: 'array', items: { type: 'string' }, description: 'known problems or missing parts' },
    requests: { type: 'array', items: { type: 'string' }, description: 'what the integrator must do or know' },
  },
}
const FINDINGS = {
  type: 'object', required: ['played', 'findings', 'praise'],
  properties: {
    played: { type: 'array', items: { type: 'string' }, description: 'what was really run, with result' },
    praise: { type: 'array', items: { type: 'string' }, description: 'what works well and must not be broken' },
    findings: {
      type: 'array',
      items: {
        type: 'object', required: ['severity', 'area', 'title', 'evidence', 'suggestion'],
        properties: {
          severity: { type: 'string', enum: ['blocker', 'major', 'minor'], description: 'blocker: cannot be played or breaks online. major: clearly hurts the experience. minor: polish' },
          area: { type: 'string', enum: ['sim', 'view'], description: 'sim: rules, network, bots, balance, tests. view: graphics, interface, input, audio, assets, build' },
          title: { type: 'string' },
          evidence: { type: 'string', description: 'steps, output, screenshot path' },
          suggestion: { type: 'string', description: 'file and concrete change' },
        },
      },
    },
  },
}
const VERDICT = {
  type: 'object', required: ['ready', 'checks', 'open', 'summary'],
  properties: {
    ready: { type: 'boolean', description: 'true only when every acceptance check really passed' },
    checks: { type: 'array', items: { type: 'object', required: ['check', 'result', 'pass'], properties: { check: { type: 'string' }, result: { type: 'string' }, pass: { type: 'boolean' } } } },
    open: { type: 'array', items: { type: 'string' }, description: 'known remaining problems, honest' },
    summary: { type: 'string', description: 'what the game is now, in five sentences, for its owner' },
  },
}

const common = `You work on the online game "${title}" in ${DIR}.
Read first: ${S}/swarm/BRIEF.md (binding rules, platform, safety), then ${DIR}/docs/DESIGN.md, ${DIR}/docs/PLAN.md, ${DIR}/docs/CODEMAP.md.
Then the guides you need: /home/games/online/shared/README.md, shared/docs/*.md (net.md is essential), /home/games/online/testkit/README.md.
The owner's words: "i want imprissive game, the gameplay content must be rich, perfect, focus in core". The players will be real friends in a room. Fun and feel beat feature count, but a thin game is a failure.
${note}
Ground rules
- Only write inside ${DIR} (and ${S}/work/${id}/ for scratch, ${S}/swarm/shots/${id}/ for pictures). Shared code and testkit are read-only: report problems in ${S}/swarm/issues/${id}-<topic>.md and work around them.
- Colleagues edit other files of this game at the same time. Re-read a file right before you edit it, make focused edits, never revert or reformat other people's work.
- The computer is shared by about 50 people and has no GPU. Node tests with testkit/fake-room.mjs are nearly free, browser runs are expensive: plan them, combine checks in one run, keep each command near one minute, never start more than one browser run at a time.
- Look at your work: take screenshots and Read them. Compare honestly with commercial games. Improve until it is good.
- Real time matters: soft deadline ${deadline} local time for the whole game (check with \`date +%H:%M\`). Save to disk early and often, keep the build working.
- Do not commit, push, publish or delete anything you did not create. Report only what you really ran.`

const run = (prompt, options) => agent(prompt, { effort: 'max', ...options })
const retry = async (prompt, options) => (await run(prompt, options)) ?? (await run(prompt + '\n\nA colleague started this and was interrupted. Look at the current files first and continue from there.', { ...options, label: options.label + ' (again)' }))

phase('Build')
const packages = plan.packages.slice(0, 6)
const built = await parallel(packages.map((p) => () =>
  retry(`${common}

You own the work package "${p.title}" (${p.key}).
Your files: ${Array.isArray(p.files) ? p.files.join(', ') : p.files}. Do not edit files of other packages. Contract modules of the skeleton are fixed: if one must change, make the smallest compatible addition and list it under requests.
${p.brief}

Build it completely, not as a stub: real content, real assets, real tuning. Write Node tests for everything without a DOM. For visual work make a small demo page, look at screenshots and iterate.
The other packages are: ${packages.filter((x) => x !== p).map((x) => x.key + ' (' + x.title + ')').join(', ')}. Program against the contracts, use small local fakes until theirs exists.${resume[p.key] ? `

IMPORTANT: this package was already started. The computer session broke off at 05:45 in the middle of the work and all files written until then are on disk. Do not start over. First list your files, run your tests, and see what the colleague before you did, said and measured with: ${resume[p.key]}
Then finish what is missing, repair half-written files, and report the whole package (their part and yours).` : ''}`,
    { label: id + ':' + p.key, phase: 'Build', schema: BUILT })))

phase('Integrate')
const report = JSON.stringify(built.map((b, i) => ({ package: packages[i].key, ...(b ?? { failed: 'no report, inspect the files' }) })))
const integrated = await retry(`${common}

You are the integrator. The packages are written, now make one great running game out of them.
Plan for integration: ${plan.integration}
Known risks: ${JSON.stringify(plan.risks)}
Reports of the builders: ${report}

Your job:
1. Wire everything in src/main.js, resolve mismatches, finish or replace anything missing. Nobody else edits now, you may touch every file of this game.
2. \`node build.mjs\` passes. All Node tests pass. Write a Node test that plays complete rounds with bots and people over fake-room (latency, late join, drop and return, "Make host", 12 or the maximum number of seats) and checks budgets and warnings.
3. The game runs in the real player: solo, and 2 to 3 people online from title to lobby to round to results to rematch. Write test/online.mjs with testkit/lab.mjs for exactly that. Expose window.__qa helpers (only when window.__QA__) to reach every phase quickly.
4. Take screenshots of title, lobby, play (several moments) and results on desktop and phone. Read them. Fix what looks broken, empty or ugly.
5. Play a full round as a player would and fix what is confusing, unfair or dull.
Leave a clean, working build.`, { label: id + ':integrate', phase: 'Integrate', schema: BUILT })

const lenses = [
  { key: 'fun', prompt: `You test FUN AND CONTENT. Play complete rounds: solo with bots, two and three people in one room, every mode, map, role and class. Use window.__qa and real input. Judge as a demanding player and as a designer: is the goal clear within ten seconds, are there decisions, tension, comebacks, funny moments, enough variety for an hour with friends, are bots believable, is the round length right, do results celebrate people, is there a reason to press rematch? Compare with DESIGN.md: what was promised and is missing or weak? Check balance with fast Node simulations of many bot rounds (win rates, length, unused options).` },
  { key: 'network', prompt: `You test ONLINE ROBUSTNESS and try to break it. Node first (fake-room, many seeds, maximum seats, 150 ms latency, jitter, 5% loss), then the real room once or twice. Check: late join in every phase, drop and return as guest and as host, "Make host" in the middle of a round, everybody leaves but one, rematch after changes, two players acting on the same thing at once, actions spammed, malformed and cheating input (NaN, huge values, wrong phase, actions for others, speed hacks), secrets not visible to others, snapshot and event budgets with maximum activity, warnings in net.stats, memory or timers left after dispose, hidden host tab, checkpoint restore, clocks. Does every player see the same truth? Is own movement smooth and are hits fair at 120 ms?` },
  { key: 'look', prompt: `You test LOOK, FEEL AND CONTROLS. Take and Read screenshots of every phase and several busy moments on desktop (1280x720), phone portrait (390x780), phone landscape (780x390) and small (320x568), alone and online. Judge like an art director and a UX designer: composition, readability of the own player and goals, contrast, lighting, empty areas, clipping, overlapping or cut text, ONVO insets at the top, text size, touch targets, consistency of style, loading screen, names and colours of players, feedback for every action. Operate it by real touch, keyboard and mouse. Check audio wiring and the sound toggle, focus loss, resize and rotation, draw calls and triangles (phones: aim below 200 calls and 400k triangles), package size and time to first frame.` },
]
const log_ = []
let open = []
for (let round = 1; round <= rounds; round++) {
  phase('Playtest')
  const tests = (await parallel(lenses.map((l) => () => run(`${common}

You are an independent playtester. You did not build this. Do NOT edit files of the game (test scripts belong in ${S}/work/${id}/).
${l.prompt}
Round ${round} of at most ${rounds}. ${round > 1 ? 'Earlier findings that should be fixed now, check each one again: ' + JSON.stringify(log_.at(-1).filter((f) => f.lens === l.key).map((f) => [f.severity, f.title])) : ''}
Report only what you saw or measured, with evidence. Rank by how much it hurts players. At most 14 findings, the most important first. No findings is a valid answer when it is true.`,
    { label: `${id}:test-${l.key}-${round}`, phase: 'Playtest', schema: FINDINGS })))).map((t, i) => (t ? { ...t, lens: lenses[i].key } : null)).filter(Boolean)
  const findings = tests.flatMap((t) => t.findings.map((f) => ({ ...f, lens: t.lens })))
  log_.push(findings)
  open = findings
  const serious = findings.filter((f) => f.severity !== 'minor')
  log(`${title}, round ${round}: ${findings.length} findings, ${serious.length} serious`)
  if (!serious.length && round > 1) break
  phase('Fix')
  const praise = tests.flatMap((t) => t.praise).slice(0, 12)
  await parallel(['sim', 'view'].map((area) => () => {
    const mine = findings.filter((f) => f.area === area)
    if (!mine.length) return null
    return retry(`${common}

You fix findings of independent playtesters in the area "${area}" (${area === 'sim' ? 'rules, network, bots, balance, tests' : 'graphics, interface, input, audio, assets, build'}). A colleague fixes the other area at the same time.
Findings, most important first: ${JSON.stringify(mine)}
What testers liked, keep it: ${JSON.stringify(praise)}

Reproduce, find the real cause, fix it properly, add a test when the problem can be tested in Node. Every blocker and major must be solved, then minors. When a finding is wrong, explain why instead of changing code.
Finish with a passing build and passing tests, and look at the result in the real player once.`, { label: `${id}:fix-${area}-${round}`, phase: 'Fix', schema: BUILT })
  }))
}

phase('Polish')
await parallel([
  () => retry(`${common}

You are the game feel and content director. The game works. Now make it memorable. The other director works on presentation (title, lobby, HUD, results, audio mix, cover, README) at the same time, you own the world: motion, impact, camera, effects, animation, props, light, map detail, variety, funny moments, bots' personality, balance of the most used options.
Play it, list the ten changes with the largest effect on enjoyment, do them in that order. Keep network budgets, phone performance and all tests intact. Take before and after screenshots and judge them honestly.
Open findings you may include: ${JSON.stringify(open.filter((f) => f.severity !== 'blocker').slice(0, 10))}`, { label: id + ':polish-world', phase: 'Polish', schema: BUILT }),
  () => retry(`${common}

You are the presentation director. Another director works on the world (motion, effects, maps, bots) at the same time. You own: title and first ten seconds, onboarding hints, lobby, HUD, results and rematch, emotes, sound and music mix, texts, loading, icons, colours for players, phone layouts, accessibility.
Then produce art/cover.jpg (1600x900 JPEG, real gameplay rendered by the game at its best moment and best angle, no interface clutter, title lettering allowed) and README.md (what it is, modes, controls for keyboard, touch and gamepad, how online works, architecture, tests, credits and licences of every reused asset). Check onvo.json: attractive two sentence description, category, capacity, min_players, controls.
Take screenshots at all sizes, Read them, iterate.`, { label: id + ':polish-stage', phase: 'Polish', schema: BUILT }),
])

phase('Verify')
const verify = (n, extra = '') => run(`${common}

You are the final verifier with fresh eyes. Nothing is ready because somebody says so. Run it yourself:
- \`node build.mjs\` (and every variant), all Node tests, test/online.mjs in the real player.
- Acceptance list of the plan: ${JSON.stringify(plan.acceptance)}
- Solo with bots from title to results. Three people online with a late join, a drop and return, a rematch. Phone portrait and landscape by touch.
- Screenshots of the best and worst moments, Read them.
- No page errors, no net warnings, package size, cover, README, credits, onvo.json, no absolute paths or leftovers in src and dist.
You may fix small problems at once (a few lines). ${extra}
ready is true only if you would happily give the invite link to the owner's friends tonight. List every check with its real result and everything that is still open.`, { label: `${id}:verify-${n}`, phase: 'Verify', schema: VERDICT })
let verdict = await verify(1)
if (verdict && !verdict.ready) {
  phase('Fix')
  await retry(`${common}

The final verifier refused the game. Fix every point, then run the failing checks again:
${JSON.stringify({ failed: verdict.checks.filter((c) => !c.pass), open: verdict.open })}`, { label: id + ':last-fix', phase: 'Fix', schema: BUILT })
  phase('Verify')
  verdict = (await verify(2, 'An earlier verifier refused it for: ' + JSON.stringify(verdict.open) + '. Check these first.')) ?? verdict
}
return { id, title, verdict, integrated, rounds: log_.map((f) => ({ total: f.length, blocker: f.filter((x) => x.severity === 'blocker').length, major: f.filter((x) => x.severity === 'major').length })), lastFindings: open.filter((f) => f.severity !== 'minor').map((f) => f.title) }
