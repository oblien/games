// node make-build.mjs <id> [deadline] [rounds]  ->  scripts/build-<id>.js with the finished plan embedded
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const S = '/tmp/claude-0/s/473610495019/scratchpad/swarm';
const [id, deadline = '06:50', rounds = '2'] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(S + '/plans/' + id + '.json', 'utf8'));
for (const key of ['title', 'packages', 'integration', 'risks', 'acceptance']) if (!plan[key]?.length) throw Error(id + ': plan without ' + key);
const note = 'The browser slots are the bottleneck of the whole night: test logic with Node and fake-room, and use a browser run only for what needs one. Section 7b of the brief (order of work) is binding.';
// Packages an interrupted run had already started, with the command that shows what was done.
import { existsSync, readdirSync } from 'node:fs';
const W = '/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/', resume = {};
for (const run of readdirSync(W)) if (existsSync(W + run + '/journal.jsonl'))
  for (const line of readFileSync(W + run + '/journal.jsonl', 'utf8').split('\n')) {
    let d; try { d = JSON.parse(line); } catch { continue; }
    if (d.type === 'started' && d.label?.startsWith(id + ':')) resume[d.label.split(':')[1]] = 'python3 ' + S + '/scripts/peek.py ' + run + ' ' + d.label + ' 60';
  }
const base = readFileSync(S + '/scripts/build.js', 'utf8');
const line = "const { id, title, plan, deadline, rounds = 3, note = '', resume = {} } = args";
if (!base.includes(line)) throw Error('build.js changed');
const out = base
  .replace("name: 'build-online-game'", "name: " + JSON.stringify('build-' + id))
  .replace(/description: '[^']*'/, 'description: ' + JSON.stringify('Build ' + plan.title + ': parallel builders, integrator, playtesters, fixes, polish, fresh verification'))
  .replace(line, () => 'const { id, title, plan, deadline, rounds = 3, note = \'\', resume = {} } = ' + JSON.stringify({ id, title: plan.title, plan, deadline, rounds: Number(rounds), note, resume }));
const file = S + '/scripts/build-' + id + '.js';
writeFileSync(file, out);
// Syntax check in the same shape the workflow runner uses (async function body after the meta export).
writeFileSync(file + '.check.mjs', 'const x = async (args, agent, parallel, pipeline, phase, log) => {' + out.replace('export const meta', 'const meta') + '\n}');
execFileSync(process.execPath, ['--check', file + '.check.mjs']);
console.log(id, '|', plan.title, '|', plan.format, '| seats', plan.capacity, '|', plan.packages.length, 'packages:', plan.packages.map((p) => p.key).join(', '), '|', Math.round(out.length / 1024) + ' KB', file);
