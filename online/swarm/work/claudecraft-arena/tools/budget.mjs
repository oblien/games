// How big is the state if split the ONVO way: (A) lossy motion frame, (B) reliable batch of state changes + events
import { p6 } from '../node/sim-nvn.mjs';
const K = ['orc-warrior','orc-shaman','undead-rogue','gnome-mage','human-paladin'];
const r = (v, m = 100) => typeof v === 'number' ? Math.round(v * m) / m : v; const J = (v, m) => JSON.stringify(v, (k, x) => r(x, m)); const q = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
const dropEv = new Set(['castRelease']); // nothing dropped by default; listed for tuning
for (const [n, A, Z] of [['1v1', [0], [3]], ['2v2', [0, 1], [2, 4]], ['3v3', [0, 1, 4], [2, 3, 4]]]) for (const every of [2, 3]) { const a = [], b = [], c = []; let msgs = 0, secs = 0, empty = 0;
  for (let seed = 1; seed <= 12; seed++) { const S = p6({ seed, prep: 3, difficulty: 'vanskelig', teams: [A, Z].map(T => T.map(k => ({ klass: K[k], control: 'bot' }))) }); const L = {}; let ev = [], t = 0;
    while (S.phase !== 'over' && t < 9000) { S.step(); t++; ev.push(...S.drainEvents()); if (t % every) continue;
      a.push(J([t, ...S.list.flatMap(u => [Math.round(u.pos.x * 100), Math.round(u.pos.y * 50), Math.round(u.pos.z * 100), Math.round(u.yaw * 100), Math.round(u.hp), Math.round(u.res)])]).length);
      if (t % 3) continue; const d = {}; for (const u of S.list) { const cur = { co: u.combo, g: [u.gcdStart, u.gcdEnd], st: u.stealth, de: u.dead, sp: u.speed, tg: u.targetId, ca: u.cast && [u.cast.ability, u.cast.start, u.cast.end, u.cast.dst], cd: u.cooldowns, dr: u.dr, fl: Object.values(u.flags).reduce((s, f, i) => s | (f ? 1 << i : 0), 0), cu: u.combatUntil };
          for (const k in cur) { const s = J(cur[k]); if ((L[u.id] ??= {})[k] !== s) { L[u.id][k] = s; (d[u.id] ??= {})[k] = cur[k]; } } 
          for (const x of u.auras) { const s = J([x.id, x.src, x.end, x.stacks, x.absorb]); const kk = 'au' + x.id; if (L[u.id][kk] !== s) { L[u.id][kk] = s; ((d[u.id] ??= {}).au ??= []).push([x.id, x.src, x.start, x.end, x.stacks, x.absorb]); } } }
      const e = ev.map(x => { const { t: _, recap, stats, ...y } = x; return y; }); ev = []; const pk = J({ d, e }); if (pk.length > 12) { b.push(pk.length); msgs++; } else empty++; c.push(pk.length); }
    secs += t / 30; const f = J({ stats: S.stats }); }
  a.sort((x, y) => x - y); b.sort((x, y) => x - y);
  console.log(`${n} motion@${30 / every}Hz avg ${(a.reduce((s, x) => s + x, 0) / a.length).toFixed(0)}B max ${a.at(-1)}B | reliable@10Hz ${(msgs / secs).toFixed(1)} msg/s avg ${(b.reduce((s, x) => s + x, 0) / b.length).toFixed(0)}B p95 ${q(b, .95)}B max ${b.at(-1)}B`); }
// checkpoint: can the whole sim be saved in 8 KB for host takeover?
{ const S = p6({ seed: 3, prep: 3, difficulty: 'vanskelig', teams: [[0, 1, 4], [2, 3, 4]].map(T => T.map(k => ({ klass: K[k], control: 'bot' }))) }); let mx = 0; for (let t = 0; t < 2400 && S.phase !== 'over'; t++) { S.step(); S.drainEvents(); if (t % 30 === 0) { const s = J({ t: S.time, ph: S.phase, fs: S.fightStart, st: S.stats, z: S.zones, p: S.projectiles, u: S.list.map(({ brain, trail, log, prev, view, vel, err, input, used, abilities, talents, dr, ...u }) => ({ ...u, used: [...used], dr })) }); mx = Math.max(mx, s.length); } } console.log('naive 3v3 checkpoint JSON max', mx, 'B (limit 8192)'); }
