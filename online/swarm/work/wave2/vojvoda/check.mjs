// Asks ring.mjs the questions the design depends on, with simple bots. Usage: nice -n 19 node check.mjs [A B C D E]
// The bots do not talk. A "pact" is a plan given to two neighbours: leave the common road alone and split its chest.
import { createRing, step, send, blow, hand, stance, revolt, T, UNITS } from './ring.mjs';
import { createRng } from '/home/games/online/shared/rng.js';
import { struct, list, uint, range, bool, int, encode } from '/home/games/online/shared/pack.js';

const COUNTER = { band: 'guard', guard: 'horse', horse: 'band', hero: 'guard' }, ROLES = ['band', 'guard', 'horse'];
const power = (l) => { let v = 0; for (const x of l) v += x.life; return v; };
function think(s, c, rnd, st) {
  const me = s.commanders[c], b = s.banners[me.banner];
  const look = [0, 1].map((dir) => {
    const r = s.roads[dir ? b.right : b.left], k = dir ? 0 : 1, foe = r.units[1 - k][0], other = dir ? r.b : r.a;
    return { dir, r, k, front: foe?.role, danger: foe?.p ?? 0, mine: power(r.units[k]), foes: power(r.units[1 - k]), n: r.units[k].length, pact: st.friend !== null && s.now < T.dusk && s.commanders[st.friend].banner === other };
  });
  for (const v of look) if (v.r.duel && rnd() < 0.7) stance(s, c, rnd.pick(ROLES));
  if (me.horn >= 100) { if (b.id !== c && rnd() < st.rebel) revolt(s, c, rnd.int(0, 1)); else if (look[0].n + look[1].n >= 2) blow(s, c); }
  if (st.friend !== null && s.events.some((e) => e.name === 'steal' && e.by === st.friend && e.t > s.now - 2 && look.some((v) => v.r.id === e.road))) st.friend = null; // a grudge
  for (const v of look) if (v.pact) {
    if (st.greedy && s.now >= (st.from ?? 0) && v.r.quiet && v.r.chest >= 12 && me.gold >= 5) { st.friend = null; send(s, c, 'horse', v.dir); return; }   // steal it
    if (v.r.quiet ? v.r.chest >= 8 && me.gold <= 7 : true) hand(s, c, v.dir);
  }
  const hot = look[0].danger * look[0].foes >= look[1].danger * look[1].foes ? look[0] : look[1];
  if (hot.foes > hot.mine * 0.9) {
    if (me.rest <= 0 && (!me.hero || (me.cross <= 0 && rnd() < 0.3))) send(s, c, 'hero', hot.dir);
    const best = COUNTER[hot.front];
    if (me.gold >= UNITS[best].cost) return void send(s, c, best, hot.dir);
    if (hot.danger > 65 && me.gold >= 3) send(s, c, me.gold >= 4 ? 'guard' : 'band', hot.dir);
    return;
  }
  if (me.gold < st.save) return;
  const open = look.filter((v) => !v.pact), row = open.length ? open : look, pick = row.length === 1 || row[0].mine <= row[1].mine ? row[0] : row[1];
  if (!me.hero && me.rest <= 0 && rnd() < 0.6) send(s, c, 'hero', pick.dir);
  send(s, c, pick.front && rnd() < 0.7 ? COUNTER[pick.front] : rnd.pick(ROLES), pick.dir);
}
function play(n, k, plan = () => ({}), watch, hz = 10) {
  const s = createRing(n), rnd = createRng('v' + n + ':' + k), next = s.commanders.map(() => rnd.range(1, 5));
  const st = s.commanders.map((o) => ({ save: rnd.range(5, 8.5), rebel: rnd.range(0, 0.35), friend: null, greedy: false, ...plan(o.id, k) }));
  let t = 0;
  while (!s.over) {
    step(s, 1 / hz); t++;
    if (t % Math.round(hz / 5) === 0) for (const o of s.commanders) if (s.now >= next[o.id] && !s.over) { think(s, o.id, rnd, st[o.id]); next[o.id] = s.now + rnd.range(0.5, 1.4); }
    if (watch && t % hz === 0) watch(s);
  }
  return s;
}
// Players 0+1 hold a pact, 2+3 do not, 4+5 do ... shifted by k. An odd player out never has one.
const half = (n) => (id, k) => ({ friend: (id ^ 1) < n && n > 3 && ((id >> 1) + k) % 2 === 0 ? id ^ 1 : null });

const Unit = struct({ id: uint(8), role: uint(2), at: range(0, 102, 0.2), life: uint(5), blow: uint(2), stun: bool, jump: bool, owner: uint(4) });
const Snap = struct({
  roads: list(struct({ id: uint(6), quiet: bool, a: uint(4), b: uint(4), meter: int(5), chest: uint(5), hands: uint(2), support: uint(2), duel: uint(3), u0: list(Unit, 15), u1: list(Unit, 15) }), 12),
  banners: list(struct({ id: uint(4), wall: uint(7), boost: bool }), 12),
  men: list(struct({ banner: uint(4), gold: uint(8), horn: uint(7), hero: uint(4) }), 12),
});
const wire = (s) => encode(Snap, {
  roads: Object.values(s.roads).map((r) => { const u = (k) => r.units[k].map((x) => ({ ...x, id: x.id & 255, role: Object.keys(UNITS).indexOf(x.role), at: Math.max(0, x.p), life: (x.life / x.max) * 31, blow: 1 })); return { ...r, hands: 0, support: 0, duel: 0, meter: r.meter * 15, u0: u(0), u1: u(1) }; }),
  banners: Object.values(s.banners).map((b) => ({ id: b.id, wall: (b.wall / s.base) * 60, boost: b.boost > 0 })),
  men: s.commanders.map((o) => ({ banner: o.banner, gold: o.gold * 10, horn: o.horn, hero: o.rest })),
}).length;

const med = (l) => [...l].sort((x, y) => x - y)[l.length >> 1], pc = (a, b) => Math.round((100 * a) / b) + '%';
const count = (s, name) => s.events.filter((e) => e.name === name).length, want = process.argv.slice(2), on = (x) => !want.length || want.includes(x);
const began = process.cpuUsage();
if (on('A')) {
  const N = 40; let win = 0, keep = [0, 0], split = 0;
  for (let k = 0; k < N; k++) {
    let seen = false; const pact = (id) => half(8)(id, k).friend !== null;
    const s = play(8, k, half(8), (q) => { if (!seen && q.now >= 90) { seen = true; for (const o of q.commanders) if (o.banner === o.id) keep[pact(o.id) ? 0 : 1]++; } });
    win += pact(s.over.won); split += count(s, 'split');
  }
  console.log('A. Does a kept deal pay? 8 players, 4 with a pact, 4 without. Winner had a pact', pc(win, N), '| own banner still up at 1:30: with', pc(keep[0], N * 4), 'without', pc(keep[1], N * 4), '| splits per round', (split / N).toFixed(1));
}
if (on('B')) {
  const N = 48, w = { thief: 0, victim: 0, loyal: 0 }, up = { thief: 0, victim: 0, loyal: 0 }; let steals = 0, gold = 0;
  for (let k = 0; k < N; k++) {
    const role = (id) => (((id >> 1) + k) % 2 ? 'loyal' : (id + (k >> 1)) % 2 ? 'thief' : 'victim'); let seen = false;
    const s = play(8, k, (id) => ({ friend: id ^ 1, greedy: role(id) === 'thief' }), (q) => { if (!seen && q.now >= 120) { seen = true; for (const o of q.commanders) if (o.banner === o.id) up[role(o.id)]++; } });
    w[role(s.over.won)]++; steals += count(s, 'steal'); gold += s.events.filter((e) => e.name === 'steal').reduce((v, e) => v + e.gold, 0);
  }
  console.log('B. Does stealing tempt? 8 players, all start with a pact, 2 of them steal at 12 gold. Wins: thieves', pc(w.thief, N), '(blind 25%), their victims', pc(w.victim, N), '(25%), loyal pairs', pc(w.loyal, N), '(50%) | own banner at 2:00: thieves', pc(up.thief, N * 2), 'victims', pc(up.victim, N * 2), 'loyal', pc(up.loyal, N * 4), '| gold per steal', (gold / Math.max(1, steals)).toFixed(0));
}
if (on('C')) {
  console.log('C. players | first war | first fall | banners at 1:00 2:00 3:00 4:00 | end median (shortest-longest) | one banner before the bell | revolts | splits, steals per round | duels per player | cards per player and minute | snapshot characters mean, max');
  for (const n of [2, 3, 4, 6, 8, 12]) {
    const N = 14, R = []; const size = [];
    for (let k = 0; k < N; k++) { const m = {}, s = play(n, k, half(n), (q) => { for (const x of [60, 120, 180, 240]) if (q.now >= x && m[x] === undefined) m[x] = Object.keys(q.banners).length; if (k < 6 && Math.round(q.now) % 5 === 0) size.push(wire(q)); }); R.push({ s, m }); }
    const ends = R.map((r) => r.s.over.t), mean = (f) => R.reduce((v, r) => v + f(r), 0) / N, when = (name) => med(R.map((r) => r.s.events.find((e) => e.name === name)?.t ?? 270)).toFixed(0) + ' s';
    console.log('  ', String(n).padStart(2), '|', when('war'), '|', when('fall'), '|', [60, 120, 180, 240].map((x) => mean((r) => r.m[x] ?? 1).toFixed(1)).join(' '), '|', med(ends).toFixed(0), '(' + Math.min(...ends).toFixed(0) + '-' + Math.max(...ends).toFixed(0) + ') |', R.filter((r) => r.s.over.how === 'united').length + '/' + N, '|', mean((r) => count(r.s, 'revolt')).toFixed(1), '|', mean((r) => count(r.s, 'split')).toFixed(1) + ', ' + mean((r) => count(r.s, 'steal')).toFixed(1), '|', mean((r) => (count(r.s, 'duel') * 2) / n).toFixed(1), '|', mean((r) => (r.s.commanders.reduce((v, o) => v + o.sent, 0) / n / r.s.over.t) * 60).toFixed(0), '|', Math.round(size.reduce((a, b) => a + b, 0) / size.length) + ', ' + Math.max(...size));
  }
}
if (on('D')) for (const [label, change] of [['proposed', {}], ['no siege from the bridge', { siege: 0 }], ['siege 3', { siege: 3 }], ['share 0.4', { share: 0.4 }], ['pay split evenly', { share: 1 }]]) {
  const old = { ...T }; Object.assign(T, change);
  console.log('D.', label.padEnd(25), [4, 8].map((n) => {
    const L = [], F = []; let big = 0, seen = 0, up = 0;
    for (let k = 0; k < 20; k++) { let id = null; const s = play(n, k, half(n), (q) => { if (id === null && q.now >= 120) { const l = Object.values(q.banners).sort((x, y) => y.members.length - x.members.length); if (l.length > 1 && l[0].members.length > l[1].members.length) { id = l[0].id; up += 1 / l.length; } else id = -1; } }); L.push(s.over.t); F.push(s.events.find((e) => e.name === 'fall')?.t ?? 270); if (id !== null && id >= 0) { seen++; big += id === s.over.won; } }
    return n + ' players: first fall ' + med(F).toFixed(0) + ' s, end ' + med(L).toFixed(0) + ' s, sole biggest banner at 2:00 wins ' + big + ' of ' + seen + ' (blind ' + up.toFixed(1) + ')';
  }).join(' | ')); Object.assign(T, old);
}
if (on('G')) for (const from of [60, 150, 185]) {
  const N = 48, w = { thief: 0, victim: 0, loyal: 0 }; let steals = 0;
  for (let k = 0; k < N; k++) {
    const role = (id) => (((id >> 1) + k) % 2 ? 'loyal' : (id + (k >> 1)) % 2 ? 'thief' : 'victim');
    const s = play(8, k, (id) => ({ friend: id ^ 1, greedy: role(id) === 'thief', from }));
    w[role(s.over.won)]++; steals += s.events.filter((e) => e.name === 'steal' && role(e.by) === 'thief' && e.t >= from && e.t < T.dusk && e.gold >= 10).length;
  }
  console.log('G. theft of 12+ gold from', from, 's on. Wins: thieves', pc(w.thief, N), '(blind 25%), victims', pc(w.victim, N), '(25%), loyal', pc(w.loyal, N), '(50%) | big thefts per round', (steals / N).toFixed(1));
}
if (on('S')) for (const [ambush, loot] of [[1, 1], [1.7, 1], [1, 2], [1.7, 2]]) {
  const N = 48, w = { thief: 0, victim: 0, loyal: 0 }, old = { ...T }; Object.assign(T, { ambush, loot }); let fall = 0;
  for (let k = 0; k < N; k++) {
    const role = (id) => (((id >> 1) + k) % 2 ? 'loyal' : (id + (k >> 1)) % 2 ? 'thief' : 'victim');
    const s = play(8, k, (id) => ({ friend: id ^ 1, greedy: role(id) === 'thief', from: 60 }));
    w[role(s.over.won)]++;
    const theft = s.events.filter((e) => e.name === 'steal' && role(e.by) === 'thief' && e.t >= 60 && e.gold >= 10);
    fall += theft.some((e) => s.events.some((f) => f.name === 'fall' && f.by === e.by && f.lost === (e.by ^ 1) && f.t > e.t && f.t < e.t + 45));
  }
  console.log('S. ambush', ambush, 'loot', loot, '| wins: thieves', pc(w.thief, N), '(blind 25%), victims', pc(w.victim, N), '(25%), loyal', pc(w.loyal, N), '(50%) | rounds where a victim fell to the thief within 45 s', pc(fall, N));
  Object.assign(T, old);
}
// Confirmation of the one variant of S that looked good, on rounds S never saw. Rule set before the run: adopt at +5 points or more for the thieves.
if (want.includes('S2')) for (const ambush of [1, 1.7]) {
  const N = 160, w = { thief: 0, victim: 0, loyal: 0 }, old = T.ambush; T.ambush = ambush;
  for (let k = 1000; k < 1000 + N; k++) {
    const role = (id) => (((id >> 1) + k) % 2 ? 'loyal' : (id + (k >> 1)) % 2 ? 'thief' : 'victim');
    w[role(play(8, k, (id) => ({ friend: id ^ 1, greedy: role(id) === 'thief', from: 60 })).over.won)]++;
  }
  console.log('S2. fresh rounds', N, '| ambush', ambush, '| wins: thieves', w.thief, pc(w.thief, N), '(blind 25%), victims', w.victim, pc(w.victim, N), '(25%), loyal', w.loyal, pc(w.loyal, N), '(50%)');
  T.ambush = old;
}
if (on('H')) for (const n of [6, 12]) {
  let raw = 0, packed = 0, units = 0;
  const r1 = (v) => Math.round(v * 10) / 10, U = (x) => [x.id, x.role[1], x.owner, r1(x.p), Math.round(x.life), r1(x.cool), r1(x.stun), r1(x.run), r1(x.jump)];
  for (let k = 0; k < 5; k++) play(n, k, half(n), (s) => {
    const { events, ...rest } = s;
    raw = Math.max(raw, JSON.stringify(rest).length);
    const small = { ...rest, roads: Object.values(s.roads).map((r) => [r.id, r.a, r.b, +r.quiet, r1(r.lock), r1(r.chest), r1(r.meter), r.owner, r.support.map(r1), r.units.map((l) => l.map(U)), r.duel, r1(r.duelAt)]), banners: Object.values(s.banners).map((b) => [b.id, b.members, Math.round(b.wall), b.from, r1(b.boost), b.left, b.right]), commanders: s.commanders.map((o) => Object.values(o).map((v) => (typeof v === 'number' ? r1(v) : +v))) };
    packed = Math.max(packed, JSON.stringify(small).length);
    units = Math.max(units, Object.values(s.roads).reduce((v, r) => v + r.units[0].length + r.units[1].length, 0));
  });
  console.log('H. checkpoint with', n, 'players: plain JSON up to', raw, 'characters, arrays with one decimal up to', packed, '| most units at once', units, '| limit about 7900');
}
if (on('F')) for (const mend of [1]) {
  const old = T.mend; T.mend = mend;
  console.log('F. repair per extra member', mend, '|', [4, 8].map((n) => ['nobody has a pact', 'half have a pact'].map((label, mixed) => {
    let big = 0, seen = 0, blind = 0; const L = [], N = 16;
    for (let k = 0; k < N; k++) { let id = null; const s = play(n, k, mixed ? half(n) : undefined, (q) => { if (id === null && q.now >= 90) { const l = Object.values(q.banners).sort((x, y) => y.members.length - x.members.length); if (l.length > 1 && l[0].members.length > l[1].members.length) { id = l[0].id; blind += 1 / l.length; } else id = -1; } }); L.push(s.over.t); if (id !== null && id >= 0) { seen++; big += id === s.over.won; } }
    return n + ' players, ' + label + ': biggest at 1:30 wins ' + big + ' of ' + seen + ' (blind ' + blind.toFixed(1) + '), end ' + med(L).toFixed(0) + ' s';
  }).join(' | ')).join(' | '));
  T.mend = old;
}
if (on('E')) { const m = (hz) => { const L = []; for (let k = 0; k < 14; k++) L.push(play(6, k, half(6), null, hz).over.t); return med(L).toFixed(0) + ' s'; }; console.log('E. median end with 6 players at 10 steps per second', m(10), ', at 30', m(30)); }
const u = process.cpuUsage(began); console.log('cpu seconds', ((u.user + u.system) / 1e6).toFixed(1));
