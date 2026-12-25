// Extract finished plans from the design journals. With --wait it ends as soon as a new one appears.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const S = '/tmp/claude-0/s/473610495019/scratchpad/swarm', W = '/root/.claude/projects/-home/e5990002-9d9d-4766-97df-f9a537d05b1b/subagents/workflows/';
const runs = () => readdirSync(W).filter((r) => existsSync(W + r + '/journal.jsonl'));
const wait = process.argv.includes('--wait'), end = Date.now() + 1000 * Number(process.argv.at(-1) > 0 ? process.argv.at(-1) : 3000);
function scan() {
  const fresh = [];
  for (const run of runs()) {
    const labels = new Map();
    for (const line of readFileSync(W + run + '/journal.jsonl', 'utf8').split('\n')) {
      if (!line) continue;
      let d; try { d = JSON.parse(line); } catch { continue; }
      if (d.type === 'started') labels.set(d.agentId, d.label);
      if (d.type !== 'result' || !/^plan2?:/.test(labels.get(d.agentId) ?? '')) continue;
      const id = labels.get(d.agentId).replace(/^plan2?:/, '').replace(/ \(again\)$/, ''), file = S + '/plans/' + id + '.json';
      if (existsSync(file) || !d.result) continue;
      writeFileSync(file, JSON.stringify(d.result, null, 1));
      fresh.push(id);
    }
  }
  return fresh;
}
let fresh = scan();
while (wait && !fresh.length && Date.now() < end) { await new Promise((r) => setTimeout(r, 5000)); fresh = scan(); }
console.log('new plans:', fresh.join(' ') || 'none', '| all:', readdirSync(S + '/plans').join(' '));
