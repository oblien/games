// Host reload, handover in a meeting, leave, late join, peeking, referee parity. Printed as facts.
import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createSession } from '/home/games/online/games/nightfall/src/net/session.js';
import { openView } from '/home/games/online/games/nightfall/src/net/protocol.js';
import { readKeys } from '/home/games/online/games/nightfall/src/net/seal.js';
const room = fakeRoom({ seats: 4, seed: 9, latency: 45, jitter: 15 });
const views = [], frames = [];
const open = (game, i) => {
  const s = createSession(game, { onMotion: (v) => { views[i] = v; } });
  room.attach(game, { ...s.handlers, signal: (from, data) => { if (data?.t === 's') frames.push(data.d); s.handlers.signal(from, data); } });
  return s;
};
const S = room.games.map(open);
await room.until(() => S.every((s) => s.phase === 'live'));
await room.advance(800);
console.log('live', S.map((s) => s.mode + ':' + s.phase + ':' + (s.mine?.i ?? '?')).join(' '));
S[0].act('start');
await room.until(() => S[0].shared.round.phase === 'tide', 30000);
await room.advance(3000);
console.log('roles', S.map((s) => s.mine.side + '/' + s.mine.kits).join(' '), '| view of guest 1 has', views[1].actors.length, 'actors, warp', views[1].me.warp);
// peek: open every section of the last frame with guest 1's key
const key = readKeys(S[1].mine.key).down, frame = frames.at(-1);
console.log('guest 1 opens own', !!openView(frame, 1, key), 'others', [2, 3].map((i) => openView(frame, i, key)));
const text = JSON.stringify(S[1].shared);
console.log('shared leaks a side or kit?', /lurker|crew"|deckhand|medic/.test(text.replace(/"lurkers":0/, '')), 'shared bytes', text.length, Object.entries(S[1].shared).map(([k, v]) => k + ':' + JSON.stringify(v).length).join(' '));
// guest walks
const me = views[1].me; let x = me.x, y = me.y;
for (let i = 0; i < 60; i++) { x += 4.3 / 30; S[1].input({ x: Math.min(x, 36), y, facing: 0, go: 1, warp: me.warp, hold: false, sx: 1, sy: 0 }); await room.advance(33); }
console.log('guest walked to', views[1].me.x.toFixed(2), 'wanted', Math.min(x, 36).toFixed(2), 'warp', views[1].me.warp);
// leave and late join
const a2 = S[2].mine.i; room.leave(2); await room.advance(5000);
console.log('left seat is a wind-up now:', S[0].shared.cast[a2].name, S[0].shared.cast[a2].bot);
const game = await room.join('Late'); const L = open(game, 4); await room.advance(2500);
console.log('late joiner', L.phase, 'took', JSON.stringify(L.mine?.took), 'actor', L.mine?.i, L.mine?.side);
// checkpoint and host reload
await room.advance(6000);
const before = { phase: S[0].shared.round.phase, sides: S[0].debug.state.actors.map((a) => a?.side?.[0]).join(''), units: S[0].debug.state.work.units };
console.log('checkpoint bytes', JSON.stringify(room.data ?? {}).length, 'public part shows', Object.keys(room.data?.app ?? {}));
S[0].dispose(); room.drop(0); await room.advance(1500);
console.log('guest sees', S[1].phase); room.back(0);
S[0] = open(room.games[0], 0); await room.advance(4000);
console.log('after host reload', S[0].mode, S[0].phase, S[0].shared.round.phase, 'frozen', S[0].shared.round.frozen, 'same sides', before.sides === S[0].debug.state.actors.map((a) => a?.side?.[0]).join(''), 'units', before.units, S[0].debug.state.work.units, 'guests', S[1].phase, L.phase);
// handover during a meeting
const st = S[0].debug.state; st.round.until = st.now + 100; await room.advance(4000);
const phase = S[0].shared.round.phase, sides = S[0].debug.state.actors.map((a) => a?.side?.[0]).join('');
const h = JSON.stringify(S[0].debug.rules.pack(S[0].debug.state)).length;
room.transfer(1); await room.advance(2500);
console.log('handover in', phase, '->', S[1].mode, S[1].phase, S[1].shared.round.phase, 'same sides', sides === S[1].debug?.state.actors.map((a) => a?.side?.[0]).join(''), 'packed json', h, 'old host is', S[0].mode, S[0].phase);
console.log('errors', room.errors.map((e) => e.error?.stack?.split('\n').slice(0, 3).join(' | ')).slice(0, 5), 'counters', JSON.stringify(room.counters));
console.log('warnings', S.map((s) => s.net?.stats.warnings).flat());
process.exit(0);
