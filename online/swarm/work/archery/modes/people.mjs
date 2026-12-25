// People among bots: a person is played by the bot code at a fixed skill, everybody else sees him as a person. Who wins, who gets the glory, how often is he down?
import { CFG } from '/home/games/online/games/archery/src/config.js';
import { think } from '/home/games/online/games/archery/src/bots/index.js';
import { HERO, HERO_IDS } from '/home/games/online/games/archery/src/data/heroes.js';
import { modeOf } from '/home/games/online/games/archery/src/modes/index.js';
import { addArcher, createWorld, stepWorld } from '/home/games/online/games/archery/src/sim/world.js';
import { hatError } from '/home/games/online/games/archery/src/sim/hats.js';
const [mode='heist', size=3, map='sunCourt', n=20, people='0', skills='2,3,4,5', seed=1] = process.argv.slice(2);
const slots = people.split(',').map(Number);
for (const skill of skills.split(',').map(Number)) {
  let won = 0, lost = 0, draw = 0, secs = 0, stuck = 0, bad = 0; const me = { d: 0, k: 0, b: 0, r: 0 }, mates = { d: 0, k: 0, b: 0, r: 0 }, foes = { d: 0, k: 0, b: 0, r: 0 }; let levels = 0, lc = 0, aimed = 0, alive = 0, gaps = [], why = {};
  for (let s = +seed; s < +seed + +n; s++) {
    const def = modeOf(mode), w = createWorld({ map, mode: def, seed: s, rules: def.rules });
    for (let i = 0; i < size * 2; i++) { const h = HERO_IDS[(s * 3 + i * (1 + s % 3)) % 8]; const a = addArcher(w, { name: HERO[h].name, team: def.rules.teams === false ? null : i % 2, hero: h, level: 2 }); if (slots.includes(i)) { a.person = true; a.seat = 'p' + i; a.name = 'Person ' + i; a.level = skill; } }
    def.start(w, { rival: 0 });
    for (const i of slots) w.archers[i].level = skill;
    for (let k = 0; k < 900 * CFG.TICK && !w.result; k++) {
      w.time += 1000 / CFG.TICK; stepWorld(w, 1 / CFG.TICK, think); w.events.length = 0; if (hatError(w)) bad++;
      const p = w.archers[slots[0]];
      if (p.alive) { alive++; const c = w.archers.filter((x) => x !== p && x.alive && x.brain?.foe === p.slot).length; aimed += c; }
      if (k % 30 === 0) for (const a of w.archers) if (!a.person && a.team !== p.team) levels += a.level, lc++;
    }
    if (!w.result) { stuck++; continue; }
    why[w.result.why] = (why[w.result.why] ?? 0) + 1;
    const p = w.archers[slots[0]], t = p.team ?? p.slot; w.result.win === t ? won++ : w.result.win === -1 ? draw++ : lost++;
    secs += w.time / 1000; if (w.result.score) gaps.push(w.result.score[p.team] - w.result.score[1 - p.team]);
    for (const a of w.archers) { const q = a.person ? me : a.team !== null && a.team === p.team ? mates : foes; q.d += a.c.downs; q.k += a.c.defeats; q.b += a.c.banked; q.r += a.c.robbed; }
  }
  const per = (q, c) => Object.entries(q).map(([k, v]) => k + ' ' + (v / n / c).toFixed(1)).join(' ');
  console.log(`skill ${skill}: won ${won} lost ${lost} draw ${draw} stuck ${stuck} bad ${bad}, ${Math.round(secs / n)} s, gap ${(gaps.reduce((a, b) => a + b, 0) / (gaps.length || 1)).toFixed(1)}, rival level ${(levels / lc).toFixed(1)}, aimed at by ${(aimed / alive).toFixed(2)} | person ${per(me, slots.length)} | mate ${per(mates, size - slots.filter((i) => i % 2 === slots[0] % 2).length || 1)} | foe ${per(foes, size)} ${JSON.stringify(why)}`);
}
