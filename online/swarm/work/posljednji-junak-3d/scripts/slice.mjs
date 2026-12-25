// Can the map build be cut into small slices? Defer every world.fixed(builder) and run the queue later.
import { load } from './load.mjs'; import { fakes } from './fakedom.mjs';
const { g, el } = fakes(); const X = load(['wc','Bl','n2','Sx','t2','ec','Vo','i1','Ug','q0','hx','cx','dx','_e'], g);
X.wc(); X.Bl = true; X.n2(); X.Vo(); const book = X.Ug(); book.stars.fill(3); book.joined = true;
const v = X.ec(), fixed0 = Object.getPrototypeOf(v).fixed; const cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; };
for (const id of [0, 1, 17]) {
  const mk = () => { const t = X.i1(book, 'campaign', id, false); const hud = el('canvas'); hud.parentElement = el('div'); return [t, hud]; };
  delete v.fixed; let [t, hud] = mk(); let c0 = cpu(); new X.Sx(hud, 1440, 900, t); const whole = cpu() - c0; const tri = () => v.decoration.reduce((a, m) => a + m.geometry.index.count / 3, 0); const a = [v.decoration.length, tri()];
  const queue = []; v.fixed = fn => { if (typeof fn !== 'function') { queue.push(() => fixed0.call(v, fn)); return; } queue.push(() => fixed0.call(v, fn)); };
  [t, hud] = mk(); c0 = cpu(); new X.Sx(hud, 1440, 900, t); const plan = cpu() - c0; const times = queue.map(f => { const s = cpu(); f(); return cpu() - s; }).sort((x, y) => y - x); delete v.fixed; const b = [v.decoration.length, tri()];
  console.log(`map ${id + 1}: whole ${whole.toFixed(0)} ms CPU | deferred: plan+ground ${plan.toFixed(0)} ms, ${queue.length} slices, longest ${times.slice(0, 4).map(x => x.toFixed(0)).join('/')} ms, median ${times[times.length >> 1].toFixed(1)} ms | meshes ${a[0]} -> ${b[0]}, tris ${a[1]} -> ${b[1]}`);
}
