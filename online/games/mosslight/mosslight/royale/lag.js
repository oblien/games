// The guest aims at interpolated host poses. Keep just enough body poses
// for the host to check a recently received shot against that view. No
// positions, hit claims, health or damage values are accepted from a guest.
const historyLength = 9;
export const maxLookback = 0.18;

function store(out, q) {
  out.actor = q;
  out.x = q.x;
  out.y = q.y;
  out.z = q.z;
  out.yaw = q.yaw;
  out.id = q.id;
  out.team = q.team;
  out.mount = q.mount;
  out.hp = q.hp;
  out.slide = q.slide;
  out.crouch = q.crouch;
  out.chute = q.chute;
  out.life = q.life;
  out.index = q.index;
  out.scale = q.scale;
  return out;
}
export function remember(s) {
  const ring = s.history;
  const slot = ring.cursor || 0;
  let frame = ring[slot];
  if (!frame) frame = ring[slot] = { field: s.field, rng: s.rng, players: [], dragon: {} };
  frame.time = s.time;
  for (let n = 0; n < s.players.length; n++) store((frame.players[n] ??= {}), s.players[n]);
  frame.boss = s.boss?.hp ? store(frame.dragon, s.boss) : null;
  ring.cursor = (slot + 1) % historyLength;
}

export function shotFrame(s, p) {
  if (!s.history?.length || p.bot || p.viewAt == null || s.time - p.viewAt < 0.02) return s;
  const target = Math.max(p.viewAt, s.time - maxLookback);
  let frame = null,
    diff = Infinity;
  for (const sample of s.history) {
    if (s.time - sample.time > maxLookback + 0.00001) continue;
    const d = Math.abs(sample.time - target);
    if (d < diff) {
      frame = sample;
      diff = d;
    }
  }
  if (!frame) return s;
  // A new occupant, rescue or takeoff must not inherit the previous
  // body's vulnerability. Never rewind cover, terrain or inventory.
  for (const old of frame.players) {
    const live = s.players[old.index];
    if (
      !live?.hp ||
      old.actor !== live ||
      old.id !== live.id ||
      old.life !== live.life ||
      old.mount !== live.mount
    )
      old.hp = 0;
  }
  if (frame.boss && (frame.boss.actor !== s.boss || !s.boss?.hp)) frame.boss = null;
  return frame;
}
