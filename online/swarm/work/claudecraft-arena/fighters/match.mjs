// A real match in Node through the real session at 60 frames per second. Prints what the bodies did.
//   node match.mjs <seconds> <size> <list clips> <seed>
import * as THREE from 'three';
const R = 'file:///home/games/online/games/claudecraft-arena/';
const { table } = await import(R + 'test/helpers/table.mjs'), { stage3d } = await import(R + 'test/helpers/stage3d.mjs');
const secs = Number(process.argv[2] ?? 40), t = table({ seats: 1, latency: 40, jitter: 10, seed: Number(process.argv[5] ?? 4) });
await t.until(() => t.seats[0].net.phase === 'live' || t.seats[0].net.phase === 'solo');
const seat = t.seats[0], st = await stage3d(seat.session);
await t.fight({ size: Number(process.argv[3] ?? 4) });
const seats = st.fighters.debug.seats, prev = {}, out = new THREE.Vector3(), slips = [], jumps = [], clips = {}, tilt = [];
let cost = 0, frames = 0, bad = 0, worst = 0, shuffles = {}, F = 1000 / 60;
for (let ms = 0; ms < secs * 1000; ms += F) {
  const me = seat.frame.me, v = seat.frame.target;
  if (me && v) {
    const a = Math.atan2(v.x - me.x, v.z - me.z), far = Math.hypot(v.x - me.x, v.z - me.z) > 2.3, side = Math.sin(ms / 900) * 0.5;
    seat.session.setIntent({ x: far ? Math.sin(a + side) : Math.cos(a) * side, z: far ? Math.cos(a + side) : -Math.sin(a) * side, yaw: a, look: a, strike: true, flex: false });
    if (Math.random() < 0.04) seat.session.press(['mark', 'smash', 'smash', 'hush', 'big', 'dash', 'ult'][(Math.random() * 7) | 0]);
  } else seat.session.setIntent({ x: 0, z: 0, strike: false, flex: false });
  seat.session.update(F / 1000);
  const f = seat.session.frame, a = performance.now();
  st.update(F / 1000);
  const c = performance.now() - a;
  cost += c;
  worst = Math.max(worst, frames > 60 ? c : 0);
  frames++;
  for (const u of f.units) {
    if (!u.on) continue;
    const s = seats[u.slot];
    if (u.form === 'fighter' && s?.body && s.seen) {
      const an = s.body.animator, key = an.act ? an.act.name : an.mode + ':' + (an.mode === 'move' ? an.style + (an.window ?? '') : an.baseName);
      clips[u.cls + '.' + key] = (clips[u.cls + '.' + key] ?? 0) + 1;
      if (an.slip > 0.03) slips.push([u.cls, key, an.slip.toFixed(3), f.clock.toFixed(1), an.speed.toFixed(1)]);
      const h = st.fighters.position(u.slot, out, 'head'), p = prev[u.slot], dx = h.x - u.x, dz = h.z - u.z, cs = Math.cos(u.yaw), sn = Math.sin(u.yaw), rx = dx * cs - dz * sn, rz = dx * sn + dz * cs, ry = h.y - u.y;
      if (![h.x, h.y, h.z].every(Number.isFinite)) bad++;
      if (p && p.cls === u.cls && p.frame === frames - 1) {
        const j = Math.hypot(rx - p.x, ry - p.y, rz - p.z);
        if (j > 0.2) jumps.push([u.cls, 'now', key, 'before', p.key, j.toFixed(2), 'at', f.clock.toFixed(2), 'act', u.act, 'before', p.act, 'moved', Math.hypot(u.x - p.ux, u.z - p.uz).toFixed(2), 'y', u.y.toFixed(2), p.uy.toFixed(2)]);
      }
      prev[u.slot] = { x: rx, y: ry, z: rz, ux: u.x, uz: u.z, uy: u.y, cls: u.cls, frame: frames, key, act: u.act };
      // Legs that shuffle: the body moves but a full-body clip plays.
      if (an.act && an.lower > 0.5 && an.speed > 2) shuffles[u.cls + '.' + key] = (shuffles[u.cls + '.' + key] ?? 0) + 1;
    }
  }
  await t.room.advance(F);
}
const f = seat.session.frame;
if (process.argv[4] === '1') console.log(Object.entries(clips).sort().map(([k, n]) => k + ' ' + n).join('\n'));
console.log('slips', slips.length, slips.slice(0, 14).map((x) => x.join(' ')).join('\n'));
console.log('jumps', jumps.length, '\n' + jumps.slice(0, 40).map((x) => x.join(' ')).join('\n'));
console.log('shuffling', JSON.stringify(shuffles));
console.log('frames', frames, 'cost per frame', (cost / frames).toFixed(2), 'ms, worst', worst.toFixed(1), 'bad', bad, f.match.phase, 'round', f.match.round, 'errors', t.room.errors?.length, t.room.errors?.slice(0, 2));
process.exit(0);
