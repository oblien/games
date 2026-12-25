import { MR, EI, zh, R0, L0 } from './orig.mjs';
const t0 = performance.now();
let m;
try { m = new MR(zh(), 239, 'quick'); } catch (e) { console.log('ctor fail', e.stack.split('\n').slice(0,6).join('\n')); process.exit(1); }
console.log('ctor ms', (performance.now()-t0).toFixed(1));
m.auto = true;
const ev = {}; let steps = 0; const t1 = performance.now();
const poss = []; let lastOwnerTeam = -1;
while (!m.ended && steps < 120*400) {
  m.step(EI(), 1/120, EI()); steps++;
  for (const e of m.events) { const k = e.type + (e.label ? ':' + e.label.replace(/\+\d/,'') : ''); ev[k] = (ev[k]||0)+1; }
  m.events.length = 0;
}
const ms = performance.now()-t1;
console.log('steps', steps, 'sim s', (steps/120).toFixed(1), 'ms/step', (ms/steps).toFixed(4), 'score', m.score, 'ended', m.ended);
console.log(Object.entries(ev).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+'='+v).join(', '));
console.log('keys', Object.keys(m).join(' '));
console.log('player keys', Object.keys(m.players[0]).join(' '));
console.log('json size', JSON.stringify(m).length);
