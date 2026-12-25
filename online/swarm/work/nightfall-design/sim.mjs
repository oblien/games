// Coarse balance model of Deep Trouble on the real layouts. Not the game code.
import { maps, field, open } from './maps.mjs';
const V = 4.3, DT = .25, SEE = 6.5;
const rand = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cache = new Map();
const F = (mid, fl, p) => { const k = mid + '|' + fl.join() + '|' + p; let f = cache.get(k); if (!f) cache.set(k, f = field(maps[mid], fl, p)); return f; };
export function round(mid, n, o, seed) {
  const m = maps[mid], r = rand(seed), pick = (a) => a[Math.floor(r() * a.length)], u = (a, b) => a + r() * (b - a);
  const wings = [...new Set(Object.values(m.rooms).map((q) => q.wing))].filter((w) => w !== 'hub').sort(() => r() - .5);
  const L = o.L ?? (n >= 8 ? 2 : 1), A = Array.from({ length: n }, (_, i) => ({ i, bad: i < L, up: true, x: m.button[0], y: m.button[1] + 2, todo: [], cd: 0, busy: 0, goal: null, wait: 0, fixed: 0 }));
  if (o.clown) A[n - 1].clown = true; const crew0 = n - L - (o.clown ? 1 : 0), need = Math.round(crew0 * o.need); let level = n <= 5 ? 1 : 0, fl = wings.slice(0, level), units = 0, tide = 0, clock = o.tides[0], roam = 0, meets = 0, bodies = [], sab = o.sab, crisis = null, firstKill = null, kills = 0;
  const alive = (b) => A.filter((a) => a.up && (b === undefined || a.bad === b)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const base = () => F(mid, fl, m.button);
  const los = (a, b, R) => { const d = dist(a, b); if (d > R) return false; const f = base(), k = Math.ceil(d * 2); for (let i = 1; i < k; i++) { const x = a.x + (b.x - a.x) * i / k, y = a.y + (b.y - a.y) * i / k; if (!f.walk[Math.floor(y * 2) * f.N + Math.floor(x * 2)]) return false; } return true; };
  const spots = () => open(m, fl).rooms.flatMap(([id]) => m.stations[id]);
  function deal() { const s = spots(); for (const a of A) { a.todo = [...s].sort(() => r() - .5).slice(0, o.solo); a.goal = null; a.busy = 0; a.wait = u(0, 2.5); a.x = m.button[0] + u(-2, 2); a.y = m.button[1] + 2.2; } }
  function start() { for (const a of A) if (a.bad) a.cd = Math.max(a.cd, roam ? o.again : o.first); }
  deal(); start();
  const res = (w, why) => ({ crew: w, why, roam, meets, tide, kills, units: units / need, firstKill, total: 8 + roam + meets * o.meet });
  const parity = () => alive(true).length >= alive(false).length; const finale = () => { const w = r() < o.escape + .12 * Math.min(1, units / need); roam += 30; return res(w, w ? 'escaped' : 'caught'); };
  function vote(last) {
    const c = alive(), t = new Map(), W = (q) => q.clown ? 2.4 : q.bad ? 1 + o.k * (1 + .35 * meets) * (last ? 1.2 : 1) + q.seen * o.k * 1.5 : 1 + q.seen * .8;
    const cast = alive(false).map((v) => { if (!last && r() < [.55, .35, .2, .15][Math.min(3, meets - 1)]) return -1; const list = c.filter((q) => q !== v), s = list.reduce((a, q) => a + W(q), 0); let z = r() * s; for (const q of list) if ((z -= W(q)) <= 0) return q.i; return list[0].i; });
    const count = () => { t.clear(); for (const v of cast) t.set(v, (t.get(v) ?? 0) + 1); return [...t.entries()].filter(([k]) => k >= 0).sort((a, b) => b[1] - a[1]); };
    let top = count(); if (top.length) for (let i = 0; i < cast.length; i++) if (r() < .35 && cast[i] !== top[0][0]) cast[i] = top[0][0];
    const crewTop = top.find(([k]) => !A[k].bad); for (const b of alive(true)) cast.push(crewTop ? crewTop[0] : -1);
    top = count(); const skip = t.get(-1) ?? 0; if (!top.length) return null; const tie = top.length > 1 && top[0][1] === top[1][1];
    if (last) return A[tie ? pick([top[0][0], top[1][0]]) : top[0][0]]; return tie || top[0][1] <= skip ? null : A[top[0][0]];
  }
  function meeting(tideUp) {
    meets++; const out = vote(false); if (out) out.up = false; bodies = []; crisis = null; sab = Math.max(sab, 15);
    if (!alive(true).length) return res(true, 'ejected'); if (parity()) return finale();
    if (tideUp) { tide++; level = Math.min(2, level + 1); fl = wings.slice(0, level); clock = o.tides[tide]; } else clock = Math.max(30, clock);
    if (tideUp || true) deal(); for (const a of A) a.seen = 0; start(); return null;
  }
  for (const a of A) a.seen = 0;
  for (let guard = 0; guard < 6000; guard++) {
    roam += DT; clock -= DT; sab -= DT;
    if (!crisis && sab <= 0 && alive(true).length) { const s = spots(); crisis = { left: 40, sites: [pick(s), pick(s)] }; sab = o.sab + 15; for (const site of crisis.sites) { const f = F(mid, fl, site); const c = alive(false).filter((a) => !a.fix).sort((a, b) => f([a.x, a.y]) - f([b.x, b.y])).slice(0, 1 + (r() < .4)); for (const a of c) { a.fix = site; a.busy = 0; a.goal = null; } } }
    if (crisis) { crisis.left -= DT; crisis.sites = crisis.sites.filter((s) => !alive(false).some((a) => a.fix === s && a.fixed >= 2.5)); if (!crisis.sites.length) { crisis = null; for (const a of A) { a.fix = null; a.fixed = 0; } } else if (crisis.left <= 0) return res(false, 'sabotage'); else for (const s of crisis.sites) if (!alive(false).some((a) => a.fix === s) && alive(false).length) pick(alive(false)).fix = s; }
    for (const a of A) {
      if (!a.up) { if (!a.bad && !a.clown) units += DT / o.ghost; continue; }
      if (a.wait > 0) { a.wait -= DT; continue; }
      let target = null;
      if (a.bad) {
        a.cd -= DT;
        if (a.cd <= 0) {
          const prey = alive(false).filter((q) => los(a, q, 8.5)).sort((p, q) => dist(a, p) - dist(a, q))[0];
          if (prey && !alive(false).some((w) => w !== prey && (los(w, prey, SEE) || los(w, a, SEE)))) {
            if (dist(a, prey) <= 1.6) { if (r() < 1 - Math.exp(-DT * 1.1)) { prey.up = false; kills++; firstKill ??= roam; bodies.push({ x: prey.x, y: prey.y, t: roam }); a.cd = o.cd; a.goal = pick(spots()); a.busy = 0; if (r() < .4) { const f = F(mid, fl, a.goal); a.wait = 1.5; a.x = a.goal[0]; a.y = a.goal[1]; } if (parity()) return finale(); } continue; }
            const d = dist(a, prey), s = Math.min(d, V * DT); a.x += (prey.x - a.x) / d * s; a.y += (prey.y - a.y) / d * s; continue;
          }
        }
        if (a.busy > 0) { a.busy -= DT; continue; }
        a.goal ??= pick(spots()); target = a.goal;
      } else {
        if (a.fix) target = a.fix;
        else { if (a.busy > 0) { a.busy -= DT; if (a.busy <= 0) { if (!a.clown) units += (a.duo ? 1.5 : 1) * (alive(false).length <= 3 ? 2 : 1); a.goal = null; a.duo = false; a.wait = u(.8, 3.5); } continue; }
          if (!a.goal) { const pal = r() < o.buddy ? pick(alive(false).filter((q) => q !== a && q.goal && !q.duo && dist(a, q) < 14).concat([null])) : null; if (pal) { a.goal = pal.goal; if (a.todo.length) a.todo.pop(); } else if (a.todo.length) { a.todo.sort((p, q) => F(mid, fl, p)([a.x, a.y]) - F(mid, fl, q)([a.x, a.y])); a.goal = a.todo.splice(r() < .75 ? 0 : Math.floor(r() * a.todo.length), 1)[0]; } else { a.goal = pick(spots()); a.duo = true; } }
          target = a.goal; }
      }
      const f = F(mid, fl, target); let go = V * DT, i = Math.floor(a.x * 2), j = Math.floor(a.y * 2);
      if (!Number.isFinite(f.d[j * f.N + i])) { a.x = m.button[0]; a.y = m.button[1] + 2; continue; }
      while (go > 0 && f.d[j * f.N + i] > .3) { let b = f.d[j * f.N + i], bi = i, bj = j; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const k = (j + y) * f.N + i + x; if (f.d[k] < b && f.walk[j * f.N + i + x] && f.walk[(j + y) * f.N + i]) { b = f.d[k]; bi = i + x; bj = j + y; } } go -= bi !== i && bj !== j ? .7071 : .5; if (bi === i && bj === j) break; i = bi; j = bj; }
      a.x = i / 2 + .25; a.y = j / 2 + .25;
      if (f.d[j * f.N + i] <= .8) { if (a.fix) a.fixed += DT; else if (a.bad) { a.busy = u(4, 8); a.goal = null; } else a.busy = a.duo ? u(16, 24) : u(o.task[0], o.task[1]); }
    }
    if (units >= need) { const a = alive(false).length, want = Math.ceil(a / 2); let k = 0; for (const b of alive(true)) for (let s = 0; s < 3; s++) if (r() < .5) k++; return res(a - k >= want, a - k >= want ? 'launch' : 'launch failed'); }
    let rep = null; for (const b of bodies) { for (const w of alive()) if (los(w, b, 5.5)) { if (roam - b.t < 15) w.seen = 1; if (!w.bad && r() < 1 - Math.exp(-DT / 1.2)) rep = b; } }
    if (rep) { const z = meeting(clock <= 20 && tide < o.tides.length - 1); if (z) return z; }
    if (clock <= 0) { if (tide >= o.tides.length - 1) { meets++; const out = vote(true); return res(!!out?.bad, out?.bad ? 'last breath' : 'drowned'); } const z = meeting(true); if (z) return z; }
  }
}
const base = { need: 11, solo: 3, task: [7, 12], tides: [90, 80, 70], first: 14, cd: 24, k: .9, meet: 42, sab: 35, ghost: 22, buddy: .35, escape: .33, again: 24 };
const N = +(process.env.N ?? 260), pct = (x) => (100 * x).toFixed(0).padStart(3) + '%';
function show(label, mid, n, o) { const R = []; for (let s = 0; s < N; s++) R.push(round(mid, n, { ...base, ...o }, 1000 + s * 7919)); const why = {}; for (const x of R) why[x.why] = (why[x.why] ?? 0) + 1; const av = (f) => R.reduce((a, x) => a + f(x), 0) / N;
  console.log(label.padEnd(24), mid.padEnd(6), 'n' + String(n).padEnd(2), 'crew', pct(av((x) => x.crew ? 1 : 0)), 'min', (av((x) => x.total) / 60).toFixed(1), 'meet', av((x) => x.meets).toFixed(1), 'kill1', av((x) => x.firstKill ?? 240).toFixed(0) + 's', 'kills', av((x) => x.kills).toFixed(1), 'charge', pct(av((x) => Math.min(1, x.units))), Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(100 * v / N)).join(', ')); }
const mode = process.argv[2] ?? 'size';
if (mode === 'size') for (const n of [4, 5, 6, 7, 8, 9, 10]) show('base', 'reef', n, {});
if (mode === 'need') for (const need of [8, 10, 12, 14]) for (const n of [5, 8, 10]) show('need ' + need, 'reef', n, { need });
if (mode === 'cd') for (const cd of [18, 24, 30]) for (const n of [5, 8, 10]) show('cd ' + cd, 'reef', n, { cd });
if (mode === 'skill') for (const k of [.3, .9, 1.8]) for (const n of [5, 8, 10]) show('read skill ' + k, 'reef', n, { k });
if (mode === 'final') { const t = JSON.parse(process.argv[3]); for (const mid of ['reef', 'trench']) for (const n of [4, 5, 6, 7, 8, 9, 10]) show('final', mid, n, t[n] ?? t.d); }

if (mode === 'grid') for (const n of [4, 5, 6, 7, 8, 9, 10]) for (const cd of [26, 34, 42]) for (const need of [9, 12]) show('cd ' + cd + ' need ' + need, 'reef', n, { cd, need, first: 20 });

if (mode === 'tune') { const T = { 4: { cd: 30, first: 22, again: 24, need: 8, escape: .38 }, 5: { cd: 30, first: 20, again: 22, need: 8, escape: .36 }, 6: { cd: 28, first: 18, again: 20, need: 8, escape: .34 }, 7: { cd: 22, first: 15, again: 15, need: 9, escape: .3 }, 8: { cd: 36, first: 24, again: 30, need: 8, escape: .36 }, 9: { cd: 34, first: 22, again: 28, need: 8, escape: .34 }, 10: { cd: 32, first: 20, again: 26, need: 8, escape: .32 } };
  for (const mid of ['reef', 'trench']) for (const n of [4, 5, 6, 7, 8, 9, 10]) show('tuned', mid, n, T[n]);
  for (const k of [.4, 1.6]) for (const n of [5, 8, 10]) show('read skill ' + k, 'reef', n, { ...T[n], k }); }

if (mode === 'last') { const T = { 4: { cd: 30, first: 20, again: 22, need: 8, escape: .24 }, 5: { cd: 28, first: 20, again: 22, need: 8, escape: .24 }, 6: { cd: 24, first: 16, again: 18, need: 9, escape: .24, clown: 1 }, 7: { cd: 22, first: 14, again: 15, need: 9, escape: .24, clown: 1 }, 8: { cd: 36, first: 24, again: 30, need: 7, escape: .4 }, 9: { cd: 32, first: 20, again: 26, need: 7, escape: .4, clown: 1 }, 10: { cd: 30, first: 18, again: 24, need: 7, escape: .4, clown: 1 } };
  for (const mid of ['reef', 'trench']) for (const n of [4, 5, 6, 7, 8, 9, 10]) show('last', mid, n, T[n]); }
