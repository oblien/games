// Authority = p6({net:true}); guest = gS mirror. The encoder is reconstructed from the decoder uS/lS/gS (main.js:15197-15623).
import { p6, gS } from '../node/sim-nvn.mjs';
const lS = { hp:'hp',hpMax:'hm',res:'rs',combo:'co',gcdStart:'g0',gcdEnd:'g1',stealth:'st',stealthHold:'sh',dead:'de',deadAt:'da',speed:'sp',area:'ar',grounded:'gr',knocked:'kn',combatUntil:'cu',ccEnd:'cc',boost:'bo' };
const FL = ['stunned','rooted','feared','silenced','disarmed','immune','warded','cloaked','incapacitated','locked'];
const G = ['phase','fightStart','fightTime','gatesOpen','gatesShut','dampening','fury','winner'];
const r3 = (v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v; const J = (v) => JSON.stringify(v, (k, x) => r3(x));
export function encoder(me) { const last = {}; let g0 = {}, z0 = '[]', known = new Set(), ackSent = 0;
  return (sim, tick, ev) => { const u = {};
    for (const a of sim.list) { const o = {}, L = (last[a.id] ??= {}); const put = (k, v) => { const s = J(v); if (L[k] !== s) { L[k] = s; o[k] = v === undefined ? null : JSON.parse(s); } };
      for (const k in lS) put(lS[k], a[k]); put('ca', a.cast); put('cd', a.cooldowns); put('dr', a.dr); put('us', [...a.used]); put('au', a.auras); put('fl', FL.reduce((s, f, i) => s | (a.flags[f] ? 1 << i : 0), 0)); put('pk', a.picks);
      const hidden = me && a.id !== me.id && a.team !== me.team && !sim.canSee(me.id, a.id); if (me && a.team !== me.team) put('vi', !hidden);
      if (!hidden) { put('x', a.pos.x); put('y', a.pos.y); put('z', a.pos.z); put('w', a.yaw); }
      if (me && a.id === me.id) { put('mo', a.motion?.kind ?? null); put('dv', !!a.driven); put('ep', a.epoch); put('sq', a.faceSeq); if (o.ep !== undefined || o.dv !== undefined) for (const [k, v] of [['x', a.pos.x], ['y', a.pos.y], ['z', a.pos.z], ['w', a.yaw]]) o[k] = r3(v); } else put('tg', a.targetId);
      if (Object.keys(o).length) u[a.id] = o; }
    const pk = { k: tick, u }; const g = {}; for (const k of G) if (g0[k] !== r3(sim[k])) g[k] = g0[k] = r3(sim[k]); if (Object.keys(g).length) pk.g = g;
    const zs = J(sim.zones); if (zs !== z0) { z0 = zs; pk.z = JSON.parse(zs); }
    if (sim.projectiles.length || known.size) { pk.p = sim.projectiles.map(p => known.has(p.id) ? [p.id, r3(p.pos.x), r3(p.pos.y), r3(p.pos.z)] : JSON.parse(J(p))); known = new Set(sim.projectiles.map(p => p.id)); }
    if (ev.length) pk.e = ev; if (me?.fix) { pk.f = me.fix.map(r3); me.fix = null; } return pk; }; }
export function serverInput(sim, unit, m) { // validate + feed: this is all the glue the authority needs
  unit.sees = m.k ?? unit.sees; for (const c of m.c ?? []) if (c[7] === unit.epoch) unit.claims.push({ n: c[0], x: c[1], y: c[2], z: c[3], yaw: c[4], fwd: c[5], strafe: c[6] });
  const i = {}; if (m.g) { i.targetId = m.g[0]; unit.tgSeq = m.g[1]; } if (m.b) i.attack = true; if (m.x) i.cancel = true; if (m.a) { i.ability = m.a; i.on = m.on; if (m.at) i.ground = { x: m.at[0], z: m.at[1] }; } if (Object.keys(i).length) sim.setInput(unit.id, i); }
export function run({ teams, seed = 5, lat = 3, jit = 2, group = 2, secs = 120, script }) {
  const S = p6({ seed, difficulty: 'normal', prep: 3, net: true, teams }); const me = S.list.find(u => u.control === 'player'); const enc = encoder(me);
  let rnd = seed; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647; const toC = [], toS = []; let lastC = 0, lastS = 0;
  const C = gS({ start: { me: me.id, prep: 3, teams: teams.map(T => T.map(({ klass }) => ({ klass }))) }, names: {}, send: (m) => { lastS = Math.max(lastS, t + lat + Math.floor(rand() * jit)); toS.push([lastS, JSON.stringify(m)]); } });
  const cu = C.units.get(me.id); let t = 0, bytes = 0, up = 0, upN = 0, peak = 0, pk = 0, err = 0, errN = 0, worst = 0, hpBad = 0, evC = 0, buf = []; const sizes = [];
  for (t = 1; t <= secs * 30 && S.phase !== 'over'; t++) {
    while (toS.length && toS[0][0] <= t) { const s = toS.shift()[1]; up += s.length; upN++; serverInput(S, me, JSON.parse(s)); }
    S.step(); const p = JSON.stringify(enc(S, t, JSON.parse(J(S.drainEvents())))); buf.push(p);
    if (t % group === 0) { const n = buf.reduce((s, x) => s + x.length, 0); sizes.push(n); bytes += n; pk++; lastC = Math.max(lastC, t + lat + Math.floor(rand() * jit)); for (const x of buf) toC.push([lastC, x]); buf = []; }
    while (toC.length && toC[0][0] <= t) C.receive(JSON.parse(toC.shift()[1]));
    script?.(C, cu, t); C.step(); evC += C.drainEvents().length; C.alpha = 0.5;
    if (S.phase === 'fight' && !me.dead) { const d = Math.hypot(cu.pos.x - me.pos.x, cu.pos.z - me.pos.z); err += d; errN++; worst = Math.max(worst, d); } }
  sizes.sort((a, b) => a - b); const T = t / 30;
  return { phase: S.phase, winner: S.winner, mirrorPhase: C.phase, mirrorWinner: C.winner, secs: T.toFixed(0), downKBs: (bytes / T / 1024).toFixed(2), avgPkt: (bytes / pk).toFixed(0), p95: sizes[Math.floor(sizes.length * .95)], max: sizes.at(-1), upKBs: (up / T / 1024).toFixed(2), upHz: (upN / T).toFixed(1), avgPosErr: (err / errN).toFixed(3), worstPosErr: worst.toFixed(2), corrections: C.net.fixes, hpSame: S.list.every(u => Math.abs(C.units.get(u.id).hp - u.hp) < 1 || u.dead), casts: S.stats[me.id].casts, dmg: S.stats[me.id].damage, hits: evC }; }
const K = { w: 'orc-warrior', s: 'orc-shaman', r: 'undead-rogue', m: 'gnome-mage', p: 'human-paladin' };
const P = (k) => ({ klass: K[k], control: 'player' }), Bt = (k) => ({ klass: K[k], control: 'bot' });
const chase = (rot) => (C, u, t) => { const foe = C.list.filter(x => x.team !== u.team && !x.dead).sort((a, b) => Math.hypot(a.pos.x - u.pos.x, a.pos.z - u.pos.z) - Math.hypot(b.pos.x - u.pos.x, b.pos.z - u.pos.z))[0]; if (!foe) return;
  const yaw = Math.atan2(foe.pos.x - u.pos.x, foe.pos.z - u.pos.z), d = Math.hypot(foe.pos.x - u.pos.x, foe.pos.z - u.pos.z); C.setInput(u.id, { yaw, fwd: d > 3 ? 1 : 0, strafe: Math.sin(t / 40) > .6 ? 1 : 0, jump: t % 97 === 0 });
  if (t % 8 === 0) C.setInput(u.id, { targetId: foe.id, attack: true, ability: rot[(t / 8 | 0) % rot.length] }); };
const W = ['storm', 'hogg', 'sprekk', 'virvel', 'nevestot', 'knekk', 'nadestot', 'krigsrus', 'steinhud', 'brytfri'];
if (import.meta.url === 'file://' + process.argv[1]) for (const [n, teams] of [['1v1', [[P('w')], [Bt('m')]]], ['2v2', [[P('w'), Bt('s')], [Bt('m'), Bt('r')]]], ['3v3', [[P('w'), Bt('s'), Bt('p')], [Bt('m'), Bt('r'), Bt('p')]]]])
  for (const [lat, jit] of [[2, 2], [5, 4]]) console.log(n, `oneway~${((lat + jit / 2) / 30 * 1000).toFixed(0)}ms`, JSON.stringify(run({ teams, lat, jit, script: chase(W) })));
