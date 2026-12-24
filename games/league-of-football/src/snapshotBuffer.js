// Live room snapshots on the server's own timeline. The room steps every TICK_MS and stamps each view
// with its tick, so tick * TICK_MS is the server clock. Snapshots reach the page in bursts (a late one,
// then two or three at once); drawing the newest one freezes and then jumps. Instead we draw a moment a
// little in the past, between two snapshots, and the delay follows how late snapshots arrive.
export const TICK_MS = 50;
const KEEP = 24;
const CLOCK_WINDOW = 200;
const MIN_DELAY_MS = 60;
const MAX_DELAY_MS = 300;
const MAX_EXTRAPOLATE_MS = 200;

export class SnapshotBuffer {
  constructor() {
    this.reset();
  }

  reset() {
    this.snaps = [];
    this.lateness = [];
    this.offsetMs = null;
    this.delayMs = 100;
  }

  push(tick, atMs, view) {
    if (!Number.isFinite(tick)) return;
    const last = this.snaps[this.snaps.length - 1];
    if (last && tick <= last.tick) {
      if (tick < last.tick - 40) this.reset();
      else return;
    }
    this.snaps.push({ tick, atMs, players: indexPlayers(view), ball: Array.isArray(view?.b) ? view.b.slice(0, 7) : null });
    if (this.snaps.length > KEEP) this.snaps.shift();
    this.lateness.push(atMs - tick * TICK_MS);
    if (this.lateness.length > CLOCK_WINDOW) this.lateness.shift();
    // The earliest arrival in the window is the network floor; everything above it is jitter.
    this.offsetMs = Math.min(...this.lateness);
    const late = this.lateness.map((x) => x - this.offsetMs).sort((a, b) => a - b);
    const p97 = late[Math.min(late.length - 1, Math.floor(late.length * 0.97))];
    const want = Math.max(MIN_DELAY_MS, Math.min(MAX_DELAY_MS, p97 + 20));
    this.delayMs += (want - this.delayMs) * (want > this.delayMs ? 0.25 : 0.005);
  }

  renderTick(nowMs) {
    if (this.offsetMs === null) return null;
    return (nowMs - this.offsetMs - this.delayMs) / TICK_MS;
  }

  // Bracketing pair and blend for a render tick; past the newest, a capped extrapolation.
  bracket(rt) {
    const s = this.snaps;
    if (!s.length) return null;
    if (rt <= s[0].tick) return { a: s[0], b: s[0], u: 0, ahead: 0 };
    for (let i = s.length - 1; i > 0; i--) {
      if (s[i - 1].tick <= rt) {
        if (rt <= s[i].tick) return { a: s[i - 1], b: s[i], u: (rt - s[i - 1].tick) / (s[i].tick - s[i - 1].tick), ahead: 0 };
        break;
      }
    }
    const newest = s[s.length - 1];
    return { a: newest, b: newest, u: 0, ahead: Math.min(MAX_EXTRAPOLATE_MS, (rt - newest.tick) * TICK_MS) / 1000 };
  }

  playerAt(id, rt, out) {
    const br = this.bracket(rt);
    const pa = br?.a.players.get(id);
    const pb = br?.b.players.get(id);
    if (!pa || !pb) return null;
    out.x = pa.x + (pb.x - pa.x) * br.u + pb.vx * br.ahead;
    out.y = pa.y + (pb.y - pa.y) * br.u;
    out.z = pa.z + (pb.z - pa.z) * br.u + pb.vz * br.ahead;
    return out;
  }

  ballAt(rt, out) {
    const br = this.bracket(rt);
    const a = br?.a.ball;
    const b = br?.b.ball;
    if (!a || !b) return null;
    // A kick or a reset moves the ball farther than it can roll in one tick: no blend across that.
    const jump = Math.hypot(b[0] - a[0], b[2] - a[2]) > 4.5;
    const u = jump ? (br.u < 0.5 ? 0 : 1) : br.u;
    out.x = a[0] + (b[0] - a[0]) * u + (b[3] || 0) * br.ahead;
    out.y = a[1] + (b[1] - a[1]) * u;
    out.z = a[2] + (b[2] - a[2]) * u + (b[5] || 0) * br.ahead;
    out.owner = (u < 0.5 ? a[6] : b[6]) || null;
    return out;
  }
}

function indexPlayers(view) {
  const m = new Map();
  for (const sp of Array.isArray(view?.p) ? view.p : []) {
    m.set(sp.id, { x: sp.x, y: sp.y || 0, z: sp.z, vx: sp.vx || 0, vz: sp.vz || 0 });
  }
  return m;
}
