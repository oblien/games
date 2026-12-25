import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createSession } from '/home/games/online/games/claudecraft-arena/src/net/session.js';
const solo = process.argv[2] === 'solo';
const room = fakeRoom({ seats: solo ? 1 : 3, latency: 60, jitter: 20, loss: 0.02, solo });
const S = room.games.map((game) => { const s = createSession(game); room.attach(game, s.handlers); return s; });
const seen = S.map(() => ({}));
S.forEach((s, i) => s.onEvent((e) => (seen[i][e.name + (e.local ? '*' : '')] = (seen[i][e.name + (e.local ? '*' : '')] ?? 0) + 1)));
let t = 0;
const frames = async (ms, fn) => { for (let k = 0; k < ms / 16; k++) { S.forEach((s, i) => { fn?.(s, i, t); s.update(0.016); }); await room.advance(16); t += 16; } };
await frames(1200);
console.log(S.map((s) => s.frame.screen + ' ' + s.net.phase), S[0].frame.units.filter((u) => u.on).map((u) => u.cls + ':' + u.name + (u.me ? '*' : '')));
await S[0].act('pick', { pick: 'mage' });
S[0].act('start');
await frames(4500);
console.log(S.map((s) => s.frame.screen + ' ' + s.frame.match.phase), S[0].frame.units.filter((u) => u.on).map((u) => u.cls + ':' + u.name + ':' + u.team + (u.me ? '*' : '')));
const wander = (s, i, t) => { const f = s.frame, me = f.me, v = f.target; if (!me) return; const a = v ? Math.atan2(v.x - me.x, v.z - me.z) : Math.atan2(-me.x, -me.z); const far = v ? Math.hypot(v.x - me.x, v.z - me.z) > 2.4 : true; s.setIntent({ x: far ? Math.sin(a) : 0, z: far ? Math.cos(a) : 0, yaw: a, strike: true, flex: false, look: a }); if (t % 160 < 16) s.press(['mark', 'smash', 'hush', 'big', 'dash', 'ult'][(t / 160 | 0) % 6]); };
let worst = 0;
for (let r = 0; r < 14; r++) {
  await frames(10000, wander);
  if (!solo) { const st = S[0].net.state.S; if (st) S.forEach((s, i) => { const slot = s.frame.me?.slot; if (slot != null && i) { const b = st.slots[slot].body; worst = Math.max(worst, Math.hypot(b.x - s.frame.me.x, b.z - s.frame.me.z)); } }); }
  const f = S[0].frame;
  console.log(r, f.screen, f.match.phase, 'round', f.match.round, f.match.score.join('-'), 'clock', f.clock.toFixed(1), f.units.filter((u) => u.on).map((u) => u.form[0] + Math.round(u.hp * 100)).join(' '), 'things', f.things.length);
}
console.log('worst own error', worst.toFixed(2));
console.log(seen[0]); console.log(seen[1]);
S.forEach((s) => console.log(s.net.stats.warnings, s.net.stats.snapshotMax, s.net.stats.checkpointBytes, s.net.rtt, s.net.stats.dropped));
room.assertClean();
console.log(room.counters);
