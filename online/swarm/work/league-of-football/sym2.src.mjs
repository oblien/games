import { createMatch, step } from './poc-sim.src.mjs';
// C: +-0.4 m random jitter at every kickoff.  D: conceding side kicks off (its striker stands on the ball), other side stays 7 m away.
const jitter = (m) => { for (const p of m.P) if (!p.gk) { p.x += (m.rnd() - 0.5) * 0.8; p.z += (m.rnd() - 0.5) * 0.8; } };
const own = (m, team) => { const p = m.by.get(team + '_0'); p.x = 0.4; p.z = team === 'blue' ? 0.9 : -0.9; };
let firstBlue = 0, kos = 0;
for (const mode of ['C jitter', 'D conceding side kicks off']) for (const n of [1, 2, 3]) { const N = 10; let b = 0, r = 0; for (let s = 1; s <= N; s++) { const m = createMatch({ perTeam: n, seed: s * 7919 }); let last = m.ball, sb = 0; const ko = (t) => (mode[0] === 'C' ? jitter(m) : own(m, t)); ko(s % 2 ? 'blue' : 'rival'); let wait = true; while (m.t < 180) { step(m); if (m.ball !== last) { last = m.ball; ko(m.sc.blue > sb ? 'rival' : 'blue'); sb = m.sc.blue; } } b += m.sc.blue; r += m.sc.rival; } console.log(`${mode} ${n}v${n}: blue ${(b / N).toFixed(1)} rival ${(r / N).toFixed(1)} goals/match (${N} matches)`); }
// who wins the untouched mirrored kickoff? first possession over 40 seeds
for (const n of [1, 2, 3]) { let c = { blue: 0, rival: 0, none: 0 }; for (let s = 1; s <= 40; s++) { const m = createMatch({ perTeam: n, seed: s }); while (!m.carrier && m.t < 12) step(m); c[m.carrier ? m.by.get(m.carrier).team : 'none']++; } console.log(`mirrored kickoff ${n}v${n}: first possession`, JSON.stringify(c)); }
