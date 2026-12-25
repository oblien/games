// Real ONVO RoomBudget class vs the CURRENT referee run inside a host browser (fake room object, unmodified referee.mjs).
import { RoomBudget, roomProfiles } from './rates.mjs';
import create from '../copy/referee.mjs';
import { route } from '../copy/src/deck.js';
import { stations } from '../copy/src/layout.js';
const free = roomProfiles().free, plus = roomProfiles().plus;
console.log('profiles', JSON.stringify({ free, plus }));
// 1. burst test: 7 private emits fired back to back
for (const [name, r] of [['free', free], ['plus', plus]]) {
  const b = new RoomBudget(r); let ok = 0;
  for (let i = 0; i < 7; i++) if (b.take('host', 'events', 1000)) ok++;
  console.log(name, '7 targeted emits in one tick ->', ok, 'delivered,', 7 - ok, 'rate_limited');
}
// 2. unmodified referee, 8 seats all walking for 5 s, host seat loops back locally, other 7 via budgeted emit
const ids = Array.from({ length: 8 }, (_, i) => 'seat' + 'ABCDEFGH'[i].repeat(4));
const budget = new RoomBudget(free);
const stat = { sent: 0, limited: 0, bytes: 0, max: 0, local: 0 }; let last = {};
const room = {
  game: 'nightfall', authoritative() {}, restrict() {},
  seats: () => ({ host: ids[0], players: ids, reserved: ids }),
  send(id, data) {
    const n = Buffer.byteLength(JSON.stringify(data)); stat.max = Math.max(stat.max, n);
    if (data.token) last[id] = data;
    if (id === ids[0]) { stat.local++; return true; }
    if (!budget.take('host', 'events')) { stat.limited++; return false; }
    stat.sent++; stat.bytes += n; return true;
  },
};
const ref = create(room);
for (const id of ids) ref.receive(id, 'hello');
const token = last[ids[0]].token; let serial = 0;
const t = setInterval(() => ids.forEach((id, i) => { const s = stations[(i + serial) % 8]; ref.receive(id, [token, 'go', s.x, s.y, ++serial]); }), 900);
await new Promise((r) => setTimeout(r, 5000)); clearInterval(t); ref.close();
console.log('host-run referee, 5 s, 7 remote seats:', JSON.stringify({ ...stat, wantedPerSec: Math.round((stat.sent + stat.limited) / 5), deliveredPerSecPerSeat: +(stat.sent / 5 / 7).toFixed(2) }));
