// Stand-in for the mini games: one button per step. Keeps the contract of client/parts.js.
import { JOBS, DUOS } from '../../src/data/jobs.js';
import { SABOTAGES } from '../../src/data/sabotage.js';
import { readDuo } from '../../src/jobs/duo.js';
import { solve } from '../../src/jobs/logic.js';

/** @param {HTMLElement} host @param {import('../../src/client/parts.js').JobOptions} o @returns {import('../../src/client/parts.js').Panel} */
export function openJob(host, o) {
  const row = o.type === 'solo' ? JOBS[o.what] : o.type === 'duo' ? DUOS[o.what] : SABOTAGES[o.what], steps = row?.steps ?? 1;
  let n = 0;
  host.innerHTML = '<p style="font:800 18px sans-serif;margin:8px"></p><button style="font:800 22px sans-serif;padding:24px 34px;margin:8px"></button>';
  const [text, button] = host.children;
  text.textContent = row?.name + ' — ' + (row?.help ?? '');
  button.textContent = row?.verb ?? 'Press';
  button.onclick = () => {
    if (o.type === 'duo') return void o.act('turn', { k: 1, v: 0 });
    if (o.type === 'fix') return void o.act('fix', { v: n++ });
    o.step(++n);
    button.textContent = (row?.verb ?? 'Press') + ' ' + n + ' / ' + steps;
    if (n >= steps) o.done(solve(o.what, o.seed)); // the host checks answers now
  };
  return {
    frame(f) {
      if (o.type === 'duo' && f.view.duo) {
        const d = readDuo(o.what, f.view.duo);
        button.textContent = d.n + ' / ' + d.of + (d.turn !== undefined ? (d.turn === o.part ? '  NOW' : '  wait') : d.toNow < 120 ? '  NOW' : '  wait');
      }
    },
    close: () => host.replaceChildren(),
  };
}
