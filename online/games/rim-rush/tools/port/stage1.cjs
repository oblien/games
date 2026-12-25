// Stage 1 of the port: real people out, any team size, one person is one body. Input: the extracted simulation (see README.md here).
const fs = require('fs');
const [, , IN, OUT] = process.argv;
let s = fs.readFileSync(IN, 'utf8');
const lines0 = s.split('\n');
const fail = (m) => { throw Error(m); };
function rep(a, b, n = 1) {
  const re = new RegExp(a.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'g');
  const c = (s.match(re) || []).length; if (c !== n) fail(`expected ${n} found ${c}: ${a.slice(0, 160)}`);
  s = s.replace(re, () => b.trim());
}
/** Replace a whole top-level symbol by new text. */
function sym(name, text) {
  const re = new RegExp(`^// ${name.replace('$', '\\$')} @\\d+\\n[\\s\\S]*?(?=^// [A-Za-z0-9_$]+ @\\d+\\n|^export \\{)`, 'm');
  if (!re.test(s)) fail('no symbol ' + name);
  s = s.replace(re, () => (text ? `// ${name} (Rim Rush online)\n${text}\n` : ''));
}
// ---- 1. Real people out. Characters come from src/data/heroes.js through the roster ----------------------------
sym('Dm', 'var Dm = {};');
sym('Pv', ''); sym('Iv', ''); sym('Lv', '');
sym('Rv', 'var Rv = {};');
sym('rb', `var rb = {}; // signature dribble chains per rig, filled by registerHandles()\nexport function registerHandles(table) { for (const k in table) rb[k] = nb(...table[k]); }`);
sym('ab', 'var ab = {};');
sym('wP', ''); sym('OP', ''); sym('kP', ''); sym('MP', '');
// Badges: every character lists its own (rank 0..2) in profile.badges instead of a table of real players.
sym('FP', `function FP(e) {\n  return e.badges ?? NOTHING;\n}\nconst NOTHING = [];`);
sym('zh', 'function zh() { return []; }');
sym('eg', 'var eg = zh();');
rep('eg[e.roster[t.team].mark].players[t.id % 2].name', 'void 0');
rep('eg[e.roster[n.team].mark].players[n.id & 1].name', 'void 0');
rep('_0[2 * e.roster[t.team].mark + (t.id & 1)]', '_0[t.id % _0.length]');
rep('eb[e.roster[t.team].mark]?.[t.id % 2]', 'void 0');
rep('wI(e.roster[t.team].mark, t.id % 2)', '`Quick lift`');

// ---- 2. Any team size ------------------------------------------------------------------------------------------
rep(`(this.team = e >> 1),`, `(this.team = r),`);
rep(`constructor(e, t, n) {\n      ((this.id = e),\n        (this.team = r)`, `constructor(e, t, n, r) {\n      ((this.id = e),\n        (this.team = r)`);
rep(`e.players.map((n, r) => new TI(t * 2 + r, n, eg[e.mark].players[r])),`, `e.players.map((n, r) => new TI(t * this.per + r, n, n, t)),`);
rep(`(this.roster = e),\n        (this.players = e.flatMap(`, `(this.roster = e),\n        (this.per = e[0].players.length),\n        (this.book = new xI(this.per * 2)),\n        (this.players = e.flatMap(`);
rep(`    book = new xI();`, `    per = 2;\n    book;`);
rep(`    lines = Array.from({ length: 4 }, bI);\n    scouting = Array.from({ length: 4 }, () => new gI());`,
  `    lines;\n    scouting;\n    constructor(e) {\n      this.lines = Array.from({ length: e }, bI);\n      this.scouting = Array.from({ length: e }, () => new gI());\n    }`);
rep(`short: Array(16).fill(!1),`, `short: Array(64).fill(!1),`);
rep('var dI = (e) => Array(16).fill(e);', 'var dI = (e) => Array(64).fill(e);');
rep('let e = r.id * 4 + i.id,', 'let e = r.id * 8 + i.id,');
rep('g = n[o.id * 4 + s] + h - l;', 'g = n[o.id * 8 + s] + h - l;');
rep('let _ = o.id * 4 + s,', 'let _ = o.id * 8 + s,');
// positions after a basket
sym('mI', `// Slots per side: 0 takes the ball out. The slot of a body turns with every possession, so everybody starts one.
const START_X = [-9.75, -5.07, -2.9, 0.6], START_Z = [0.9, -2.2, 3.4, -4.4];
const GUARD_X = [-2.67, 0.73, 1.6, 4.4], GUARD_Z = [1.15, -1.9, 3.3, -3.6];
const TIP_X = [-3.05, -4.4, -4.4], TIP_Z = [-1.65, 2.2, -3.9];
function slotOf(e, id) { const t = id < e.per ? 0 : 1; return (id - t * e.per + e.turn[t]) % e.per; }
function mI(g, e, t, n) {
  let i = q(t), team = e < g.per ? 0 : 1, k = slotOf(g, e), off = team === t;
  return {
    x: i * (off ? START_X : GUARD_X)[k],
    z: (off ? START_Z : GUARD_Z)[k] * n,
    facing: q(team) * (off ? 1.18 : 1.23),
  };
}`);
rep('let i = mI(r.id, t, e.swing, n);', 'let i = mI(e, r.id, t, e.swing);');
rep('let a = mI(t.id, r, NL(e)),', 'let a = mI(e, t.id, r, NL(e)),');
rep(`let n = NL(e);
  return e.players.some((e) => {
    let r = mI(e.id, t, n);`, `let n = NL(e), g = e;
  return e.players.some((e) => {
    if (e.over > 0) return !1;
    let r = mI(g, e.id, t, n);`);
sym('RL', `var RL = (e, t) => e.players[t * e.per + ((e.per - (e.turn[t] % e.per)) % e.per)];`);
rep('(e.stopper = (1 - t) * 2),', '(e.stopper = (1 - t) * e.per),\n    (e.marks = defaultMarks(e)),');
rep(`(e.active = 0),
    (e.opponent = 2),
    e.give(t * 2),
    e.carry(e.players[e.owner]));`, `e.give(RL(e, t).id),
    e.carry(e.players[e.owner]),
    nextTurn(e, t));`);
rep(`(1 - this.winner) * 2`, `(1 - this.winner) * t.per`);

// ---- 3. One person is one body ---------------------------------------------------------------------------------
rep(`    duel = !1;\n    opponent = 2;\n    level = 1;`, `    /** Per body: is a person playing it, how good is its bot, what does it press now and in the step before. */
    humans = [];
    levels = [];
    inputs = [];
    prevs = [];
    turn = [0, 0];
    marks = [];
    helper = -1;
    rules;`);
rep(`    active = 0;\n    prev = EI();\n`, '');
rep(`    prevAway = EI();\n`, '');
rep(`constructor(e = zh(), t = 239, n = \`quick\`) {`, `constructor(e, t = 239, n = \`pier\`, o = {}) {`);
rep(`(this.roster = e),\n        (this.per`, `(this.rules = { ...RULES, ...o }),\n        (this.roster = e),\n        (this.per`);
rep(`e.players.map((n, r) => new TI(t * this.per + r, n, n, t)),
        )),`, `e.players.map((n, r) => new TI(t * this.per + r, n, n, t)),
        )),
        (this.humans = this.players.map(() => !1)),
        (this.levels = this.players.map(() => 1)),
        (this.inputs = this.players.map(EI)),
        (this.prevs = this.players.map(EI)),`);
rep(`((e.format = t), t !== \`quick\` && (t === \`arcade\` && (e.clock = 180), (e.tip = new N0(e))));`, `((e.format = t), (e.clock = e.rules.seconds), (e.tip = e.rules.tip ? new N0(e) : null));`);
rep(`step(e, t = G, n = EI()) {
      (function (e, t, n, r) {`, `step(inputs, t = G) {
      for (let k = 0; k < this.inputs.length; k++) this.inputs[k] = this.humans[k] && inputs?.[k] ? inputs[k] : EI();
      (function (e, n) {`);
rep(`    })(this, e, t, n);
    }
    finish() {`, `    })(this, t);
    }
    finish() {`);
rep('e.tip.step(e, n, t, r);', 'e.tip.step(e, n);');
rep('if (!e.auto && !OI(t) && !(e.duel && OI(r))) {', 'if (!e.auto && !e.inputs.some(OI)) {');
rep(`})(e, n, nR(t, e.prev) || (e.duel && nR(r, e.prevAway))) && tv(e);`, `})(e, n, e.players.some((p) => nR(e.inputs[p.id], e.prevs[p.id]))) && tv(e);`);
rep(`let a = e.side ? r : t,
                o = e.side ? e.prevAway : e.prev;
              (a.skill && !o.skill && e.pauseFor > y0(\`flip\`) && D0(e),`, `let a = e.players.some((p) => p.team === e.side && p.id !== e.ball.from && e.inputs[p.id].skill && !e.prevs[p.id].skill);
              (a && e.pauseFor > y0(\`flip\`) && D0(e),`);
rep(`(i.side === 1 && t.pass && !i.prev.pass && (i.active ^= 1),
              i.duel && i.side === 0 && r.pass && !i.prevAway.pass && (i.opponent ^= 1),
              (i.cutFor`, `((i.cutFor`);
rep(`})(i, n, i.auto ? null : i.side ? (i.duel ? r : null) : t, i.side ? i.prevAway : i.prev),`, `})(i, n, null, null),`);
rep(`(i.stopper = i.screen.switched ? i.screen.guard ^ 1 : i.screen.guard)`, `(i.stopper = i.screen.switched ? i.screen.coverer : i.screen.guard)`);
rep(`i.auto || (e.id !== i.active && (!i.duel || e.id !== i.opponent))`, `!i.humans[e.id] || gathering(i, e)`);
rep(`i.playerStep(e, o ?? (e.team ? r : t), o !== null, n);`, `i.humans[e.id] && o
                ? i.playerStep(e, { ...i.inputs[e.id], x: o.x, z: o.z, sprint: !0 }, !1, n)
                : i.playerStep(e, o ?? i.inputs[e.id], o !== null, n);`);
rep(`((e.prev = { ...t }), (e.prevAway = { ...r }));`, `for (let k = 0; k < e.inputs.length; k++) e.prevs[k] = { ...e.inputs[k] };`);
rep(`let a = e.team ? i.prevAway : i.prev,\n        o = i.owner === e.id,`, `let a = i.prevs[e.id],\n        o = i.owner === e.id,`, 1);
rep(`return this.auto || (!!e.team && !this.duel);`, `return !this.humans[e.id];`);
rep(`return !this.auto && (e.id === this.active || (this.duel && e.id === this.opponent));`, `return !!this.humans[e.id];`);
rep(`return this.rival(e) ? this.level : 1;`, `return this.levels[e.id];`);
rep(`\n              e.id === i.active &&`, '', 1);
fs.writeFileSync(OUT, s);
console.log('stage 1 ok', s.length);
