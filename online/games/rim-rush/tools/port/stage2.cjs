// Stage 2 of the port: AI for 2 to 4 a side, passing to a chosen mate, tip-off, shove, overboard, match rules, events with names.
// node stage2.cjs <stage1 output> <out>
const fs = require('fs');
const [, , IN, OUT] = process.argv;
let s = fs.readFileSync(IN, 'utf8');
const fail = (m) => { throw Error(m); };
const esc = (a) => a.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
function rep(a, b, n = 1) {
  const re = new RegExp(esc(a), 'g'); const c = (s.match(re) || []).length;
  if (c !== n) fail(`expected ${n} found ${c}: ${a.slice(0, 200)}`);
  s = s.replace(re, () => b.trim());
}
function sym(name, text) {
  const re = new RegExp(`^// ${name.replace('$', '\\$')} (?:@\\d+|\\(Rim Rush online\\))\\n[\\s\\S]*?(?=^// [A-Za-z0-9_$]+ (?:@\\d+|\\(Rim Rush online\\))\\n|^export \\{)`, 'm');
  if (!re.test(s)) fail('no symbol ' + name);
  s = s.replace(re, () => (text ? `// ${name} (Rim Rush online)\n${text}\n` : ''));
}

// ---- rules and helpers, placed before the match class ------------------------------------------------------------
sym('L0', `/** The match is decided now: target reached, or any lead in overtime. */
function L0(e) {
  const lead = Math.abs(e.score[0] - e.score[1]);
  if (e.overtime) return lead > 0;
  return e.rules.target > 0 && Math.max(...e.score) >= e.rules.target && lead >= e.rules.winBy;
}`);
sym('R0', `/** After the clock: overtime when level, otherwise nothing (the match is over). */
function R0(e) { return e.score[0] === e.score[1] ? { side: 1 - e.side, overtime: !0 } : void 0; }`);
sym('z0', `var z0 = (e, t) => ({ overtime: t, clock: e.rules.overtime });`);
rep("t.overtime ? `Overtime` : `Quarter ` + e.period", "`Next basket wins`");
rep("return t ? `Overtime` : e.period === 2 ? `Halftime` : `End of Q` + e.period;", "return `Overtime`;");
rep('(e.clock = e.rules.seconds)', '(e.clock = e.rules.seconds || 600)');
rep("e.format !== `pickup` && (e.clock = Math.max(0, e.clock - t)),", 'e.rules.seconds && (e.clock = Math.max(0, e.clock - t)),');
rep('(e.shot = Math.max(0, e.shot - t)),', 'e.rules.shotClock && (e.shot = Math.max(0, e.shot - t)),');
rep("d = e.format !== `arcade` || e.period === 4,", 'd = !0,');
rep("e.format === `pickup`\n ? Math.max(21, e.score[1 - t.team] + 2) - e.score[t.team]\n : 1 / 0,", 'e.rules.target ? Math.max(e.rules.target, e.score[1 - t.team] + e.rules.winBy) - e.score[t.team] : 1 / 0,');
s = s.replace(/\.shot = 12\b/g, '.shot = SHOT(e)');
rep('(t.shot = SHOT(e))', '(t.shot = SHOT(t))');
rep('12 - e.shot < cL[r]', 'SHOT(e) - e.shot < cL[r]');

// ---- who is near, who guards whom, who gets the pass ---------------------------------------------------------------
sym('PI', `function PI(e, t, n = 0) {
  let r = 20;
  for (let i of e.players)
    if (i.team !== t.team && i.act !== \`stumble\` && !i.over) {
      let e = n ? Math.hypot(t.x - i.x - i.vx * n, t.z - i.z - i.vz * n) : rh(t, i);
      r = Math.min(r, e);
    }
  return r;
}
const down = (p) => p.act === \`stumble\` || p.over > 0;
/** The mate a bot plays with: the best option for a pass. Open, near the rim, on his feet. */
function mateOf(e, t) {
  let best = null, top = -1 / 0;
  for (const m of e.players) {
    if (m.team !== t.team || m === t) continue;
    const v = (down(m) ? -50 : 0) + 1.1 * Math.min(3, PI(e, m)) - 0.42 * ih(m) - 0.05 * Math.max(0, rh(t, m) - 7) - (m.y > 0.05 ? 2 : 0) + (e.wants[m.id] > e.time ? 2.5 : 0);
    if (v > top) { top = v; best = m; }
  }
  return best;
}
/** The mate a person passes to: where the stick points, or the best option when the stick rests. */
function aimMate(e, t, x, z) {
  const len = Math.hypot(x, z);
  if (len < 0.3 || e.per === 2) return mateOf(e, t);
  let best = null, top = -1 / 0;
  for (const m of e.players) {
    if (m.team !== t.team || m === t || m.over > 0) continue;
    const dx = m.x - t.x, dz = m.z - t.z, d = Math.max(0.1, Math.hypot(dx, dz));
    const v = (dx * x + dz * z) / (d * len) - 0.02 * d - (down(m) ? 0.6 : 0) + (e.wants[m.id] > e.time ? 0.15 : 0);
    if (v > top) { top = v; best = m; }
  }
  return best ?? mateOf(e, t);
}
/** Nearest body of the other side. */
function rivalOf(e, t) {
  let best = null, top = 1 / 0;
  for (const m of e.players) { if (m.team === t.team || m.over > 0) continue; const d = rh(m, t); if (d < top) { top = d; best = m; } }
  return best;
}
/** Place of a body among its mates, without the body \`but\`. */
function rankOf(e, t, but) { let k = 0; for (const m of e.players) { if (m === t) return k; if (m.team === t.team && m !== but) k++; } return k; }
const ORDERS = { 1: [[0]], 2: [[0, 1], [1, 0]], 3: [], 4: [] };
for (const n of [3, 4]) (function add(a, left) { if (!left.length) { ORDERS[n].push(a); return; } for (const x of left) add([...a, x], left.filter((y) => y !== x)); })([], [...Array(n).keys()]);
/** Man to man: e.marks[defender] = attacker, e.stopper guards the ball, e.helper is the next man between ball and rim. */
function assign(e, now) {
  const ball = e.players[e.owner];
  if (!ball || (!now && e.tick % 6)) return;
  const n = e.per, us = (1 - ball.team) * n, them = ball.team * n, close = H((5.8 - ih(ball)) / 2.8), cost = [];
  for (let d = 0; d < n; d++) {
    const p = e.players[us + d], lame = down(p) ? 4 : 0, skill = [0, 0.78, 1][e.cpuLevel(p)];
    for (let a = 0; a < n; a++) {
      const m = e.players[them + a], held = e.marks[p.id] === m.id;
      cost.push(m === ball
        ? rh(p, ball) + Math.max(0, (ball.x - p.x) * q(ball.team)) * 0.55 + lame + (held ? 0 : 1.13) - skill * (close * (p.ratings.block - 65) * 0.032 + (1 - close) * (p.ratings.perimeter - 80) * 0.036)
        : 0.76 * rh(p, m) + lame * 0.3 + (held ? 0 : 0.5));
    }
  }
  let best = ORDERS[n][0], low = 1 / 0;
  for (const o of ORDERS[n]) { let c = 0; for (let d = 0; d < n; d++) c += cost[d * n + o[d]]; if (c < low - 1e-9) { low = c; best = o; } }
  let near = 1 / 0; e.helper = -1;
  for (let d = 0; d < n; d++) {
    const p = e.players[us + d]; e.marks[p.id] = them + best[d];
    if (them + best[d] === ball.id) e.stopper = p.id;
    else { const w = rh(p, ball) + 0.4 * ih2(p, ball.team) + (down(p) ? 9 : 0) + (e.helper === p.id ? -0.8 : 0); if (w < near) { near = w; e.helper = p.id; } }
  }
}
const ih2 = (p, team) => Math.hypot(p.x - q(team) * K, p.z);
function defaultMarks(e) { return e.players.map((p) => (p.id + e.per) % (2 * e.per)); }
function nextTurn(e, side) { e.turn[side] = (e.turn[side] + 1) % e.per; }
/** A pass is on its way to this body: it runs to the ball by itself. */
function gathering(e, p) { return e.ball.delivery !== null && e.ball.to === p.id && (e.ball.mode === \`pass\` || e.ball.mode === \`lob\`) && !down(p); }`);

// stopper choice of the original (two a side) -> assignment for any size
rep(`(function (e) {
                  let t = e.players[e.owner];
                  if (!t) return;
                  let n = e.players[t.id ^ 1],
                    r = (1 - t.team) * 2,
                    i = e.players[r],
                    a = e.players[r + 1],
                    o = H((5.8 - ih(t)) / 2.8),
                    s = [0, 0.78, 1][e.cpuLevel(i)],
                    c = (r, i) =>
                      rh(r, t) +
                      0.76 * rh(i, n) +
                      Math.max(0, (t.x - r.x) * q(t.team)) * 0.55 +
                      (r.act === \`stumble\` ? 3 : 0) +
                      (r.id === e.stopper ? 0 : 1.13) -
                      s * (o * (r.ratings.block - 65) * 0.032 + (1 - o) * (r.ratings.perimeter - 80) * 0.036);
                  e.stopper = c(i, a) <= c(a, i) ? i.id : a.id;
                })(i),`, `assign(i),`);
rep('(e.marks = defaultMarks(e)),', '(e.marks = defaultMarks(e)), (e.helper = -1),');
rep('(t.stopper = (1 - this.winner) * t.per)', '0');
rep('r = e.players[(1 - t.team) * 2],\n      i = e.players[r.id + 1],\n      o = rh(t, r) < rh(t, i) ? r : i;', 'o = rivalOf(e, t) ?? t;');
rep('Math.min(rh(t, e.players[t.id ^ 2]), rh(t, e.players[t.id ^ 3]))', 'Math.min(9, PI(e, t))');

// with the ball
rep(`let n = e.players[t.id ^ 1],
                                        r = e.cpuLevel(t),`, `let n = mateOf(e, t),
                                        r = e.cpuLevel(t),`);
// pass
rep(`function jI(e, t, n, r = !1, i) {
  let a = e.players[t.id ^ 1],`, `function jI(e, t, n, r = !1, i) {
  let a = i ? aimMate(e, t, i.x, i.z) : mateOf(e, t),`);
rep('if (a.act === `stumble` || a.y > 0.05 ||', 'if (!a || down(a) || a.y > 0.05 ||');
rep('i && e.players[t.id ^ 1].act !== `stumble`', 'i && !down(mateOf(e, t))');
rep('e.pass(t, n.boost)', 'e.pass(t, n.boost, !1, r ? void 0 : n)');
// flip of joy
rep(`let n = e.players[t.id ^ 1];
  n.y ||`, `let n = e.players.filter((m) => m.team === t.team && m !== t && !m.over).sort((a, b) => ih(a) - ih(b))[0];
  !n || n.y ||`);

// ---- screens ---------------------------------------------------------------------------------------------------------
rep(`constructor(e, t) {
      let n = e.players[t.id ^ 1],
        r = e.players[e.stopper],
        i = e.players[e.stopper ^ 1];
      ((this.handler = t.id),`, `screener;
    coverer;
    constructor(e, t) {
      let n = screenerFor(e, t),
        r = e.players[e.stopper],
        i = e.players.find((p) => e.marks[p.id] === n.id) ?? r;
      ((this.handler = t.id),
        (this.screener = n.id),
        (this.coverer = i.id),`);
rep('r = e.players[this.handler ^ 1];', 'r = e.players[this.screener];');
rep('r.act === `stumble` ||\n        e.cutFor > 0 ||', 'down(r) ||\n        e.cutFor > 0 ||');
rep(`if (t.team === r.team)
        return this.phase === \`roll\``, `if (t.id === this.screener)
        return this.phase === \`roll\``);
rep('if (!(this.phase === `approach` || this.switched || r.act !== `run`)) {', 'if (t.team !== r.team && !(this.phase === `approach` || this.switched || r.act !== `run`)) {');
rep('} else if (this.coverage === `show` && (!this.attacking || this.age < 0.32))', '} else if (t.id !== this.coverer) return;\n        else if (this.coverage === `show` && (!this.attacking || this.age < 0.32))');
rep('t.id === (e.screen.handler ^ 1)', 't.id === e.screen.screener');
rep('(a || o) &&\n                    ((e.screen = new fL(e, i))', '(a || o) && screenerFor(e, i) &&\n                    ((e.screen = new fL(e, i))');
sym('pL', `/** Only bots set screens. The nearest one on his feet. */
function screenerFor(e, t) { let b = null; for (const m of e.players) if (m.team === t.team && m !== t && !e.humans[m.id] && !down(m) && (!b || rh(m, t) < rh(b, t))) b = m; return b; }
var pL = 10;`);

// ---- without the ball --------------------------------------------------------------------------------------------------
rep(`(function (e, t, n, r) {
                                    let i = q(t.team),
                                      a = t.profile.style,
                                      o = n.z > 0.48 ? -1 : n.z < -0.48 || t.z >= 0 ? 1 : -1;`, `(function (e, t, n, r) {
                                    let i = q(t.team),
                                      a = t.profile.style,
                                      o = n.z > 0.48 ? -1 : n.z < -0.48 || t.z >= 0 ? 1 : -1, k = rankOf(e, t, n);
                                    // Third and fourth man keep the floor wide: one in the far corner, one behind the ball.
                                    if (k === 1) return ih(n) < 8.8 ? r(i * (K - 1.3), -o * 4.7, ih(t) > 7) : r(H(n.x + i * 3.4, 1.73 - K, K - 1.73), -o * 4.3, ih(t) > 11);
                                    if (k === 2) return r(H(ih(n) < 6 ? i * (K - 7.1) : n.x - i * 2.3, -9, 9), Math.abs(n.z) > 2 ? -Math.sign(n.z) * 0.8 : o * 2.4);`);
rep(`o = e.players[t.id ^ 1],
                                      s = e.cpuLevel(t),
                                      { ratings: c } = t,`, `p = t.id === e.stopper,
                                      o = e.players[p ? (e.helper >= 0 ? e.helper : t.id) : e.stopper],
                                      s = e.cpuLevel(t),
                                      { ratings: c } = t,`);
rep(`p = t.id === e.stopper,
                                      m = p ? n : e.players[n.id ^ 1],`, `first = p || t.id === e.helper,
                                      m = p ? n : e.players[e.marks[t.id]] ?? n,`);
rep('b = !p && v && rh(t, n) < 3.6,', 'b = !p && first && v && rh(t, n) < 3.6,');
rep(`y =
                                        !p &&
                                        s > 0 &&`, `y =
                                        !p &&
                                        first &&
                                        s > 0 &&`);
rep(`o = e.players[t.id ^ 1],
                                            { ratings: s } = t,`, `o = e.players[t.id === e.stopper ? (e.helper >= 0 ? e.helper : t.id) : e.stopper],
                                            { ratings: s } = t,`);
rep('o.ratings.block > s.block + 20 &&', 'o !== t && o.ratings.block > s.block + 20 &&');
rep('(!c || (o.act !== `block` && n.t < 0.41))', '(!c || ((o === t || o.act !== `block`) && n.t < 0.41))');

// ---- loose ball and passes on the way -------------------------------------------------------------------------------------
rep(`a = e.players[t.id ^ 1],
                              o = e.ball,
                              s = e.cpuLevel(t);`, `mates = e.players.filter((m) => m.team === t.team && m !== t),
                              k = rankOf(e, t, null),
                              o = e.ball,
                              s = e.cpuLevel(t);`);
rep(`return rh(a, d) + 0.22 < rh(t, d)
                                ? r(e.players[o.from].x - i, e.players[o.from].z)`, `return mates.some((a) => !down(a) && rh(a, d) + 0.22 < rh(t, d))
                                ? (d = e.players[e.marks[t.id]] ?? e.players[o.from], r(d.x - i, d.z))`);
rep('if (t.team === e.side) return r(t.x + i * 1.8, -Math.sign(u) * 2.8);', 'if (t.team === e.side) return r(t.x + i * 1.8, -Math.sign(u) * [2.8, 4.4, 0.6][Math.min(2, rankOf(e, t, e.players[o.to]))]);');
rep(`i = e.players[t.id ^ 1];
                                if (t.team === e.side)
                                  return dL(i) < dL(t)`, `i = e.players.filter((m) => m.team === t.team && m !== t && !down(m)).sort((a, b) => dL(a) - dL(b))[0] ?? t;
                                if (t.team === e.side)
                                  return rankOf(e, t, i) > 1 ? { x: n - r * 6.4, z: t.z > 0 ? 2.2 : -2.2 } : dL(i) < dL(t)`);
rep('let a = e.players[t.id === e.stopper ? e.ball.from : e.ball.from ^ 1],', 'let a = e.players[e.marks[t.id]] ?? e.players[e.ball.from],');
rep(`if (f(a) < f(t)) {`, `if (mates.some((a) => f(a) < f(t))) {`);
rep('return r(H(l + 2.6 * i, -10.1, 10.1), u > 0 ? -2.55 : 2.55);', 'return r(H(l + (k === 3 ? -2.2 : 2.6) * i, -10.1, 10.1), (u > 0 ? -1 : 1) * [2.55, 4.3, 0.7, 2.55][k]);');
rep('(e.act === `stumble` || e.act === `follow` ? 2.1 : 0)', '(e.over > 0 ? 50 : e.act === `stumble` || e.act === `follow` ? 2.1 : 0)');

// ---- tip-off -------------------------------------------------------------------------------------------------------------------
sym('N0', `/** Jump ball. One jumper a side: a person if there is one. The ball goes up by itself. */
var N0 = class {
    elapsed = -0.5;
    winner = -1;
    tappedAt = 0;
    jumped = [!1, !1];
    cpu = [-1, -1];
    jumpers = [0, 0];
    receivers = [0, 0];
    tries = 0;
    constructor(e, tries = 0) {
      this.tries = tries;
      ((e.owner = -1), (e.attract = !1), (e.ball.mode = \`free\`), (e.ball.x = e.ball.z = 0), (e.ball.y = Pm));
      for (const team of [0, 1]) {
        const all = e.players.filter((p) => p.team === team), people = all.filter((p) => e.humans[p.id]);
        const tall = [...(people.length ? people : all)].sort((a, b) => b.standingReach - a.standingReach || a.id - b.id)[0];
        const s = team ? -1 : 1; let k = 0;
        this.jumpers[team] = tall.id;
        for (const t of all) {
          const n = t === tall;
          if (!n && !k) this.receivers[team] = t.id;
          ((t.x = n ? -s * 0.66 : s * TIP_X[k]), (t.z = s * (n ? 0.36 : TIP_Z[k])),
            (t.facing = n ? (s * Math.PI) / 2 : Math.atan2(-t.x, -t.z)), (t.vx = t.vz = 0), (t.cool = t.protection = 0));
          n || k++;
        }
        const lag = [0.21, 0.15, 0.09][e.cpuLevel(tall)];
        this.cpu[team] = k0 + lag - e.random() * (lag + 0.08);
      }
    }
    get ready() { return this.elapsed >= 0.36 && this.elapsed < 0.6; }
    get canJump() { return this.elapsed < 0.72; }
    step(t, n) {
      const a = (this.elapsed += n), o = t.ball;
      for (const e of [0, 1]) {
        const p = t.players[this.jumpers[e]], person = t.humans[p.id], now = t.inputs[p.id], was = t.prevs[p.id];
        (person ? now.shoot && !was.shoot : a >= this.cpu[e]) && a > n && this.canJump && !this.jumped[e]
          ? ((this.jumped[e] = !0), (p.leap = 1.04), p.action(\`block\`), t.cue(\`jump\`, p))
          : p.act === \`block\` && t.playerStep(p, EI(), !person, n);
      }
      if (this.winner < 0) {
        o.y = Math.max(Pm, M0(Math.max(0, a)));
        if (a < O0) return;
        const hand = (id) => { const p = t.players[id]; return p.y > 0.38 ? p.y + 2.24 * p.lift : 0; };
        const l = hand(this.jumpers[0]), r = hand(this.jumpers[1]);
        if (Math.max(l, r) < o.y && this.tries < 1) { a >= 1.38 && (t.tip = new N0(t, this.tries + 1)); return; }
        const s = l - r;
        ((this.tappedAt = a), (this.winner = Number(Math.abs(s) < 0.001 ? t.random() < 0.5 : s < 0)), (t.openingSide = this.winner));
        t.cue(\`pickup\`, o, \`tip\`, this.winner, 0, this.jumpers[this.winner]);
      }
      const s = t.players[this.receivers[this.winner]], c = Math.min(1, (a - this.tappedAt) / A0), l = s.facing;
      const u = s.hand * b0(\`receive\`, 0.15, 26), d = b0(\`receive\`, 0.15, 28);
      ((o.x = c * (s.x + s.lift * (Math.sin(l) * d + Math.cos(l) * u))),
        (o.z = c * (s.z + s.lift * (Math.cos(l) * d - Math.sin(l) * u))),
        (o.y = M0(this.tappedAt) * (1 - c) + s.lift * b0(\`receive\`, 0.15, 27) * c + 2.45 * c * (1 - c)));
      if (c >= 1) { t.tip = null; t.side = this.winner; t.give(s.id); t.carry(s); assign(t, !0); }
    }
  };`);

// ---- events carry who did what to whom ---------------------------------------------------------------------------------------
rep('cue(e, t, n = ``, r = this.side, i = 0) {\n      this.events.push({ type: e, x: t.x, y: t.y, z: t.z, team: r, label: n, force: i });\n    }',
  '/** Something to see or hear. by: body that did it, to: body it happened to, -1 for nobody. */\n    cue(e, t, n = ``, r = this.side, i = 0, by = t.id ?? -1, to = -1) {\n      this.events.push({ type: e, x: t.x, y: t.y, z: t.z, team: r, label: n, force: i, by, to });\n    }');
rep('e.cue(n ? `block` : `steal`, r, n ? `Denied!` : `Stripped!`, t.team);', 'e.cue(n ? `block` : `steal`, r, n ? `Denied!` : `Stripped!`, t.team, 0, t.id, lost);');
rep('let r = e.ball,\n    i = n && (r.mode === `shot` || e.owner !== -1);', 'let r = e.ball, lost = e.owner >= 0 ? e.owner : r.from,\n    i = n && (r.mode === `shot` || e.owner !== -1);');
rep('return (LP(e, n, `lanes`), e.give(n.id), e.cue(`steal`, t, cF.intercepted, n.team), !0);', 'return (LP(e, n, `lanes`), e.give(n.id), e.cue(`steal`, t, cF.intercepted, n.team, 0, n.id, t.from), !0);');
rep('(e.cue(t.slam ? `dunk` : `score`, t, o + `  +` + t.points), (e.pauseFor = 1.12));', '(e.cue(t.slam ? `dunk` : `score`, t, o, n, t.points, t.from, helped), (e.pauseFor = 1.12), (e.last = { by: t.from, to: -1, points: t.points, slam: t.slam, assist: helped }));');
rep('n = e.side;\n        (e.book.basket(e),', 'n = e.side, helped = e.book.assistedBy;\n        (e.book.basket(e),');
rep('_F(e, n, -Math.sign(t.x) * (1.6 + 1.8 * Math.abs(i)), a * 3.4);', 'n.over > 0 || (_F(e, n, -Math.sign(t.x) * (1.6 + 1.8 * Math.abs(i)), a * 3.4, t.id), e.cue(`poster`, n, ``, t.team, 1, t.id, n.id), e.extra[t.id].posters++);');
rep('e.cue(`squeak`, a, `Ankle breaker!`, t.team),', '(a.hitBy = t.id), (a.hitAt = e.time), e.extra[t.id].ankles++, e.cue(`ankle`, a, `Ankle breaker!`, t.team, 1, t.id, a.id),');
rep('e.cue(`pickup`, t));', 'e.cue(t.rebound ? `rebound` : `pickup`, t, ``, r.team, 0, n));', 1);

// ---- knocked down, overboard, shove ---------------------------------------------------------------------------------------------
sym('_F', `/** Knock a body off its feet. n, r: speed it slides with. by: who did it. */
function _F(e, t, n, r, by = -1) {
  let i = Math.sign(n * Math.cos(t.facing) - r * Math.sin(t.facing)) || t.hand;
  ((t.jump = t.y),
    t.action(\`stumble\`),
    (t.fall = i),
    (t.drop = t.jump > 0.05 ? gF(t.jump) : 0),
    (t.vx = n),
    (t.vz = r),
    (t.recovery = t.drop + y0(\`fall\`) + 0.04),
    (t.safe = e.rules.safe + t.recovery));
  if (by >= 0) ((t.hitBy = by), (t.hitAt = e.time));
  e.cue(\`floor\`, t, \`\`, t.team, 0, by, t.id);
}
/** Open water on three sides: both ends and the near side (z > 0). The far side is the stand. */
var EDGE = { x: 11.62, z: 6.22, out: 0.9 };
function overEdge(p) { return Math.abs(p.x) > EDGE.x || p.z > EDGE.z; }
/** Splash. The body leaves the match for rules.swim seconds and climbs out where it fell in. */
function overboard(e, p) {
  const by = p.hitBy >= 0 && e.time - p.hitAt < 2.6 ? p.hitBy : -1;
  ((p.over = e.rules.swim), (p.overX = p.x), (p.overZ = p.z), (p.y = p.jump = 0));
  if (by >= 0 && by !== p.id) e.extra[by].splashes++;
  e.extra[p.id].soaked++;
  e.cue(\`splash\`, p, \`\`, 1 - p.team, 1, by, p.id);
}
function swimStep(e, p, dt) {
  const left = (p.over = Math.max(0, p.over - dt));
  p.vx *= 0.94; p.vz *= 0.94; p.t += dt;
  p.x = H(p.x + p.vx * dt, -EDGE.x - EDGE.out, EDGE.x + EDGE.out); p.z = Math.min(EDGE.z + EDGE.out, p.z + p.vz * dt);
  if (left > 0.45) return;
  // The last half second is the climb: back to the edge of the deck.
  const tx = H(p.overX, -e.bounds.runX + 0.1, e.bounds.runX - 0.1), tz = H(p.overZ, -e.bounds.runZ, e.bounds.runZ - 0.1), k = 1 - Math.exp(-dt * 9);
  p.x += (tx - p.x) * k; p.z += (tz - p.z) * k;
  if (left <= 0) { ((p.x = tx), (p.z = tz), (p.vx = p.vz = p.y = p.jump = 0), (p.recovery = 0), (p.safe = e.rules.safe), p.action(\`run\`), (p.facing = Math.atan2(-p.x, -p.z)), (p.turbo = Math.max(p.turbo, 0.5)), e.cue(\`climb\`, p)); }
}
/** The shove lands: everybody in front within reach goes down. Whoever just got up or is in the middle of a dribble move does not. */
function shoveHit(e, p) {
  const sx = Math.sin(p.facing), sz = Math.cos(p.facing);
  let best = null, near = e.rules.shoveReach;
  for (const o of e.players) {
    if (o.team === p.team || o.y > 0.16 || o.over > 0 || o.act === \`stumble\`) continue;
    const d = rh(o, p), ahead = (o.x - p.x) * sx + (o.z - p.z) * sz;
    if (d < near && ahead > d * 0.25) { near = d; best = o; }
  }
  if (!best) return;
  const d = Math.max(0.1, near), dx = (best.x - p.x) / d, dz = (best.z - p.z) / d;
  if (best.safe > 0 || (best.act === \`cut\` && best.t > 0.05) || best.act === \`spin\`) {
    // Dodged: the one who shoved runs into nothing.
    ((p.rocked = e.time + 0.5), (p.recovery = Math.max(p.recovery, 0.9)), e.cue(\`whiff\`, p, best.safe > 0 ? \`\` : \`Dodged!\`, best.team, 0.5, best.id, p.id));
    return;
  }
  if (best.act === \`bump\` && best.t < 0.2 && (best.x - p.x) * Math.sin(best.facing) + (best.z - p.z) * Math.cos(best.facing) < 0) {
    // Both shove at the same moment: both bounce back.
    for (const [b, s] of [[p, -1], [best, 1]]) ((b.vx = s * dx * 4), (b.vz = s * dz * 4), (b.recovery = 0.7), b.brace(e.time, s * dx, s * dz, 0.8));
    e.cue(\`clash\`, best, \`Clash!\`, p.team, 1, p.id, best.id);
    return;
  }
  const power = e.rules.shove * (p.hard ? 1.25 : 1) * H(1 + (p.ratings.strength - best.ratings.strength) * 0.006, 0.75, 1.3);
  ((p.vx *= 0.35), (p.vz *= 0.35), p.brace(e.time, -dx, -dz, 0.46));
  e.extra[p.id].shoves++;
  e.cue(\`shove\`, best, \`\`, p.team, H(power / 7), p.id, best.id);
  if (best.id === e.owner) (sR(e, p, !1), _F(e, best, dx * power, dz * power, p.id));
  else if (gathering(e, best)) (_F(e, best, dx * power, dz * power, p.id));
  else _F(e, best, dx * power, dz * power, p.id);
}`);
rep(`((n.vx *= 0.945), (n.vz *= 0.945), n.t > 0.088 && n.t <= 0.088 + r)) {
              let e = t.players.filter(
                  (e) =>
                    e.team !== n.team &&
                    e.y < 0.16 &&
                    e.act === \`run\` &&
                    rh(e, n) < 1.25 &&
                    (e.x - n.x) * Math.sin(n.facing) + (e.z - n.z) * Math.cos(n.facing) > -0.03,
                ),
                r = e.find((e) => e.id === t.owner) ?? e[0];
              r &&
                (r.brace(t.time, r.x - n.x, r.z - n.z, 1),
                n.brace(t.time, n.x - r.x, n.z - r.z, 0.46),
                r.id === t.owner && r.protection <= 0 && t.random() < n.jars(r)
                  ? sR(t, n, !1)
                  : t.owner === n.id &&
                    (_F(t, r, q(n.team) * 5.2, (Math.sign(r.z - n.z) || n.hand) * 3.2),
                    t.cue(\`cross\`, r, \`Clear!\`, n.team)));
            }`, `((n.vx *= 0.945), (n.vz *= 0.945), n.t > 0.075 && n.t < 0.21 && !n.spent)) {
              const before = t.events.length;
              shoveHit(t, n);
              if (t.events.length !== before) n.spent = !0;
            }`);
// start of the shove: always possible without the ball, also when the ball is loose
rep(`u && e.recovery <= 0 && e.pushCool <= 0 && e.turbo > 0.27 && i.owner >= 0
                ? (function (e, t) {
                    (t.action(\`bump\`),
                      (t.turbo -= 0.27),
                      (t.pushCool = cR),
                      (t.recovery = 1.04),
                      (t.vx = Math.sin(t.facing) * 4.1),
                      (t.vz = Math.cos(t.facing) * 4.1),
                      e.cue(\`squeak\`, t));
                  })(i, e)`, `u && !o && i.rules.shove && e.recovery <= 0 && e.pushCool <= 0 && e.turbo > i.rules.shoveCost
                ? (function (e, t) {
                    // A little help with the aim: turn to the nearest rival in front.
                    let a = null, near = 2.3;
                    for (const o of e.players) {
                      if (o.team === t.team || o.over > 0 || o.act === \`stumble\`) continue;
                      const d = rh(o, t), off = Math.abs(x0(Math.atan2(o.x - t.x, o.z - t.z) - t.facing));
                      if (d < near && (off < 1.15 || d < 0.95)) { near = d; a = o; }
                    }
                    if (a) t.facing = Math.atan2(a.x + a.vx * 0.08 - t.x, a.z + a.vz * 0.08 - t.z);
                    (t.action(\`bump\`),
                      (t.spent = !1),
                      (t.hard = t.sprint),
                      (t.turbo -= e.rules.shoveCost),
                      (t.pushCool = e.rules.shoveCool),
                      (t.recovery = 0.85),
                      (t.vx = Math.sin(t.facing) * 5),
                      (t.vz = Math.cos(t.facing) * 5),
                      e.cue(\`lunge\`, t, \`\`, t.team));
                  })(i, e)`);
// a body in the water does nothing else
rep(`playerStep(e, t, n, r) {
      {
        let i = this;`, `playerStep(e, t, n, r) {
      {
        let i = this;
        if (e.over > 0) return void swimStep(i, e, r);
        e.safe > 0 && (e.safe -= r);`);
// bodies on the floor may cross the edge
rep(`((e.x = H(e.x + e.vx * t, -i.bounds.runX, i.bounds.runX)),
              (e.z = H(e.z + e.vz * t, -i.bounds.runZ, i.bounds.runZ)));
            let n = Math.hypot(e.vx, e.vz),`, `if (e.fall && i.rules.water) {
              ((e.x += e.vx * t), (e.z = Math.max(-i.bounds.runZ, e.z + e.vz * t)));
              if (overEdge(e)) return void overboard(i, e);
            } else ((e.x = H(e.x + e.vx * t, -i.bounds.runX, i.bounds.runX)),
              (e.z = H(e.z + e.vz * t, -i.bounds.runZ, i.bounds.runZ)));
            let n = Math.hypot(e.vx, e.vz),`);
rep(`for (let t of e.players)
            ((t.x = H(t.x, -e.bounds.baseline, e.bounds.baseline)),`, `for (let t of e.players)
            (t.fall && e.rules.water) || t.over > 0 || ((t.x = H(t.x, -e.bounds.baseline, e.bounds.baseline)),`);
rep('function pI(e, t, n, r) {', 'function pI(e, t, n, r) {\n  if ((t.fall && e.rules.water) || t.over > 0) return;');
// swimmers are nowhere for contacts, passes, rebounds, waiting for the inbound
rep('g = n[o.id * 8 + s] + h - l;', 'g = o.over > 0 || c.over > 0 ? 0 : n[o.id * 8 + s] + h - l;');
rep(`if (
                    i.act === \`bump\` ||
                    i.act === \`stumble\` ||`, `if (
                    i.over > 0 ||
                    i.act === \`bump\` ||
                    i.act === \`stumble\` ||`);
rep('n.act === `run`\n                    ? ((n.landing', 'n.act === `run` && !(n.over > 0)\n                    ? ((n.landing');
rep('t.act !== `run` && t.act !== `load`\n                  ? e.playerStep(t, EI(), !0, n)', '(t.act !== `run` && t.act !== `load`) || t.over > 0\n                  ? e.playerStep(t, EI(), !0, n)');
rep('c && u.id !== e.owner && u.act === `run` && d * a > vF', 'c && !(u.safe > 0) && u.act === `run` && d * a > vF && u.id !== e.owner');

// ---- player and match fields -----------------------------------------------------------------------------------------------------
rep('    coasting = !1;\n    constructor(e, t, n, r) {', `    coasting = !1;
    /** Seconds left in the water, where it fell in, seconds nobody can shove it, who hit it last and when. */
    over = 0;
    overX = 0;
    overZ = 0;
    safe = 0;
    hitBy = -1;
    hitAt = -9;
    spent = !1;
    hard = !1;
    constructor(e, t, n, r) {`);
rep('    helper = -1;\n    rules;', `    helper = -1;
    rules;
    /** Until when a body asks for the ball. */
    wants = [];
    /** Counters the original does not have, per body. */
    extra = [];
    last = null;`);
rep('(this.prevs = this.players.map(EI)),', '(this.prevs = this.players.map(EI)),\n        (this.wants = this.players.map(() => -1)),\n        (this.extra = this.players.map(() => ({ shoves: 0, splashes: 0, soaked: 0, posters: 0, ankles: 0 }))),');
rep('attract = !0;', 'attract = !1;');
rep('n.team ? (t.opponent = e) : (t.active = e),', '');
rep('(r.vx = r.vz = r.y = r.cool = r.recovery = r.protection = r.jump = 0),', '(r.vx = r.vz = r.y = r.cool = r.recovery = r.protection = r.jump = r.over = r.safe = 0), (r.spent = r.hard = !1),');
// equip() of the original changed line-ups in the menu
s = s.replace(/    equip\(e\) \{[\s\S]*?\n    \}\n    rival\(e\) \{/, '    rival(e) {');
// people hear their own shoes too, URL switches of the original are gone
rep('var Mg = globalThis.location?.search ?? ``;', 'var Mg = ``;');

// the rules table and the shot clock helper go in front
s = s.replace(/^\/\/ Extracted from[^\n]*\n/, `// Rim Rush simulation. Ported from the captured client (tools/port), then changed for online play. Short names are the original's:
// docs/CODEMAP.md lists the ones you need. No DOM, no three.js, no clock, no Math.random. All state is plain data or small classes on the match.
export const RULES = Object.freeze({
  seconds: 150, // 0: no clock, play to target
  overtime: 60, // next basket wins
  shotClock: 14,
  target: 0,
  winBy: 2,
  tip: true,
  water: true,
  swim: 1.8,
  safe: 1.2,
  shove: 6.2, // speed in m/s a shoved body starts to slide with. 0: no shoving
  shoveCost: 0.24,
  shoveCool: 2.2,
  shoveReach: 1.3,
});
const SHOT = (e) => e.rules.shotClock || 14;
`);
s = s.replace(/^export \{ MR,/m, 'export { MR, TI as Body, L0 as decided, mateOf, aimMate, rivalOf, gathering, down, overboard, shoveHit, _F as knockDown, EDGE, assign,');
fs.writeFileSync(OUT, s);
console.log('stage 2 ok', s.length);
