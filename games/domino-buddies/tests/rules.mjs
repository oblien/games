// The rules, checked with small positions worked out by hand and with thousands of whole matches.   node tests/rules.mjs
import * as R from '../src/rules.js';

let bad = 0;
const ok = (is, what) => { if (!is) bad++; console.log(is ? 'ok  ' : 'FAIL', what); };
const same = (a, b, what) => ok(JSON.stringify(a) === JSON.stringify(b), what + (JSON.stringify(a) === JSON.stringify(b) ? '' : `  got ${JSON.stringify(a)} instead of ${JSON.stringify(b)}`));
let seed = 7;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const L = (...x) => x.map((s) => { const [t, arm = 'c'] = s.split(':'); return [Number(t), arm, 0]; });
const make = (mode, hands, bones = [], line = [], more = {}) => { const m = R.newMatch({ mode, target: 100, ...more }, hands.length, random); Object.assign(m, { hands, bones, line, turn: 0, must: null, lead: 0 }); return m; };

same([R.allTiles().length, Math.max(...R.allTiles())], [28, 66], '28 tiles, the biggest is the 6-6');
same(R.MODES, ['draw', 'block'], 'two ways to play');
same(R.allTiles().reduce((s, t) => s + R.pips(t), 0), 168, 'a double-six set has 168 pips');
// The open ends of the line
same(R.board([]), {}, 'an empty table has no ends');
same(R.board(L('46')), { l: 4, r: 6 }, 'the 4-6 alone: 4 and 6');
same(R.board(L('55', '35:l', '15:r')), { l: 3, r: 1 }, 'a double in the middle: 3 and 1');
same(R.board(L('12', '22:r', '26:r', '66:r')), { l: 1, r: 6 }, 'doubles at the end: 1 and 6');
same(R.moves([12, 26, 34], L('12', '22:r')), [[12, 'l'], [12, 'r'], [26, 'r']], 'what fits, and where');
// Playing
{
  const m = make('draw', [[12, 66], [55, 44]], [0, 23], L('33'));
  ok(R.act(m, 0, { t: 'play', tile: 12, arm: 'l' }) === null, 'a tile that does not fit is refused');
  ok(R.act(m, 0, { t: 'pass' }) === null, 'passing is refused while the boneyard has tiles');
  ok(R.act(m, 1, { t: 'draw' }) === null, 'the other player has to wait');
  R.act(m, 0, { t: 'draw', i: 0 });
  same([m.hands[0], m.turn, m.bones], [[12, 66, 0], 0, [23]], 'draws one, still cannot play, still the same turn');
  R.act(m, 0, { t: 'draw', i: 0 });
  ok(R.act(m, 0, { t: 'draw' }) === null && !R.mayDraw(m), 'who can play must not draw');
  same(R.act(m, 0, { t: 'play', tile: 23, arm: 'r' }).map((e) => e.t), ['play'], 'now the 2-3 can be played, and the round goes on: the 1-2 still fits');
}
{
  const m = make('draw', [[12, 66], [55, 44]], [], L('33', '36:r'));
  const e = R.act(m, 0, { t: 'play', tile: 66, arm: 'r' });
  same([e.at(-1).t, e.at(-1).how, m.last.w, m.last.pts, m.score], ['round', 'blocked', 0, 15, [15, 0]], 'blocked: the fewest pips win, 18 less the own 3');
}
{
  const m = make('draw', [[36], [55, 44], [12]], [11], L('33'));
  const e = R.act(m, 0, { t: 'play', tile: 36, arm: 'r' });
  same([e.at(-1).how, m.last.pts, m.lead], ['out', 21, 0], 'going out: all pips of the others, and the winner starts next');
}
{
  const m = make('block', [[11, 36], [2]], [], L('33'));
  R.act(m, 0, { t: 'play', tile: 36, arm: 'r' });
  same([m.phase, m.last.how, m.last.w, m.last.pts, m.score], ['round', 'blocked', -1, 0, [0, 0]], 'blocked with equal hands: nobody gets points');
}
{
  const m = make('draw', [[36, 12], [55]], [], L('33'), { target: 50 }); m.score = [40, 0];
  R.act(m, 0, { t: 'play', tile: 36, arm: 'r' }); same([m.phase, m.last.w, m.score], ['round', 0, [47, 0]], 'under the target the match goes on: 40 + 10 - 3');
  const k = make('draw', [[36], [55]], [], L('33'), { target: 50 }); k.score = [40, 0]; const e = R.act(k, 0, { t: 'play', tile: 36, arm: 'r' });
  same([e.at(-1).t, k.phase, k.winner, k.score[0]], ['match', 'match', 0, 50], 'reaching the target ends the match');
}
{
  const m = make('draw', [[36], [55], [11], [44]], [], L('33'), { teams: true });
  R.act(m, 0, { t: 'play', tile: 36, arm: 'r' });
  same([m.score, m.last.pts], [[18, 0], 18], 'two against two: the tiles of the partner do not count');
}
{
  const m = R.newMatch({ mode: 'draw', target: 100 }, 3, random), best = Math.max(...m.hands.flat().filter(R.isDouble));
  ok(Number.isFinite(best) ? m.must === best && m.hands[m.turn].includes(best) && R.options(m).length === 1 : true, 'the highest double starts the first round');
}
{
  const m = R.newMatch({ mode: 'draw', target: 100 }, 3, random), v = R.view(m, 1), text = JSON.stringify(v);
  ok(v.hands === undefined && typeof v.bones === 'number' && v.hand.length === 5 && !text.includes('"hands"'), 'a player sees only the own tiles');
  v.hand.push(1); ok(m.hands[1].length === 5, 'and cannot change the match through it');
}
{ // an empty chair is skipped, also when the starting tile lies there
  const m = make('draw', [[36, 12], [35, 11], [44, 55]], [22], L('33'));
  ok(R.act(m, 0, { t: 'pass' }) === null, 'who can play may not pass');
  same([R.act(m, 0, { t: 'pass', gone: true }), m.turn, m.hands[0]], [[{ t: 'pass', s: 0, gone: true }], 1, [36, 12]], 'an empty chair is skipped and keeps its tiles');
  const n = R.newMatch({ mode: 'draw', target: 100 }, 3, random), s = n.turn; R.act(n, s, { t: 'pass', gone: true });
  ok(n.must === null && n.turn === (s + 1) % 3 && R.options(n).length === 5, 'the starter has left: the next one starts with any tile');
  const k = make('draw', [[36], [11], [22]], [], L('33')); R.act(k, 0, { t: 'pass', gone: true }); R.act(k, 1, { t: 'pass' }); R.act(k, 2, { t: 'pass' });
  same([k.phase, k.last.how, k.last.w], ['round', 'blocked', 1], 'everybody else is stuck: the round is blocked');
}
{ // chairs between two rounds
  const m = make('draw', [[36], [55], [11]], [], L('33')); m.score = [10, 20, 30]; R.act(m, 0, { t: 'play', tile: 36, arm: 'r' }); const won = m.score[0];
  ok(!R.regroup(m, [0]), 'one alone is not a game'); ok(R.regroup(m, [0, 2], [7]), 'one leaves, one comes'); same([m.players, m.score, m.lead], [3, [won, 30, 7], 0], 'everybody keeps the own points');
  R.newRound(m, random); same([m.hands.map((h) => h.length), m.turn], [[5, 5, 5], 0], 'and the winner still starts');
  const t = make('draw', [[36], [55], [11]], [], L('33')); R.act(t, 0, { t: 'play', tile: 36, arm: 'r' }); t.lead = 2; R.regroup(t, [0, 1]); same(t.lead, 0, 'the winner has left: the next one starts');
}
// Whole matches of people who play anything that is allowed; now and then a chair is empty. Nothing gets lost, nobody is stuck, somebody wins
const anything = (m) => { const o = R.options(m); return o.length ? { t: 'play', ...pick(o) } : { t: 'draw', i: Math.floor(random() * m.bones.length) }; }, pick = (o) => { const [tile, arm] = o[Math.floor(random() * o.length)]; return { tile, arm }; };
let rounds = 0, blocked = 0, longest = 0, most = 0, steps = 0, skipped = 0, moved = 0;
for (let g = 0; g < 1500; g++) {
  const mode = R.MODES[(g / 3 | 0) % 2], m = R.newMatch({ mode, target: [50, 100, 150][g % 3 && 1], teams: g % 2 === 1 }, 2 + (g % 3), random), set = JSON.stringify(R.allTiles());
  let empty = -1;
  for (let guard = 0; m.phase !== 'match'; guard++) {
    if (guard > 9000) { ok(false, 'a match without an end'); break; }
    if (m.phase === 'round') { rounds++; if (m.last.how === 'blocked') blocked++; longest = Math.max(longest, m.line.length); if (!m.cfg.teams && random() < 0.2) { const all = m.hands.map((_, i) => i), keep = all.length > 2 ? all.filter((i) => i !== empty) : all, points = m.score.reduce((a, b) => a + b, 0), gone = all.filter((i) => !keep.includes(i)).reduce((a, i) => a + m.score[i], 0); if (R.regroup(m, keep, keep.length < 4 && random() < 0.5 ? [0] : [])) { moved++; if (m.score.reduce((a, b) => a + b, 0) !== points - gone) ok(false, 'points were lost'); } } empty = -1; R.newRound(m, random); continue; }
    if (random() < 0.004) empty = empty < 0 && m.players > 2 ? Math.floor(random() * m.players) : -1;
    const s = m.turn, before = m.n, v = R.view(m, s); most = Math.max(most, v.hand.length); steps++;
    const a = s === empty ? (skipped++, { t: 'pass', gone: true }) : R.mustPass(m) ? { t: 'pass' } : anything(m);
    if (!R.act(m, s, a) || m.n !== before + 1) { ok(false, `refused ${JSON.stringify(a)} in ${JSON.stringify(m)}`); break; }
    const all = JSON.stringify([...m.hands.flat(), ...m.bones, ...m.line.map((x) => x[0])].sort((a, b) => a - b));
    if (all !== set) { ok(false, 'a tile was lost or doubled'); break; }
  }
}
ok(true, `1500 matches, ${rounds} rounds (${blocked} blocked, ${moved} with other chairs), ${steps} turns, ${skipped} skipped; longest line ${longest}, biggest hand ${most}`);
console.log(bad ? `${bad} FAILED` : 'ALL PASS');
process.exit(bad ? 1 : 0);
