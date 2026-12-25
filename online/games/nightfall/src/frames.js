// The referee uses an ordered private stream per seat. Each motion packet replaces
// the full visible set, so a diver who slips behind a wall leaves no stale position.
export function unpack(previous, packet) {
  if (packet?.token && Array.isArray(packet.players)) return packet;
  if (!previous || !packet || packet.base !== previous.token || !Array.isArray(packet.motion)) return null;
  let index = 0;
  const players = previous.players.map(({ i, alias, dead, gone, away, busy, low, doing }) => {
    const row = packet.motion[index];
    const visible = row && row[0] === i;
    const player = { i, alias, dead, gone, away };
    if (!visible) return player;
    index++;
    const [, x, y, vx, vy, face, transition] = row;
    return {
      ...player,
      x,
      y,
      vx,
      vy,
      move: !!(vx || vy),
      face,
      transition,
      ...(busy === undefined ? {} : { busy }),
      ...(low ? { low } : {}),
      ...(doing ? { doing } : {}),
    };
  });
  const wall = packet.wall === undefined ? {} : { wall: packet.wall };
  return { ...previous, time: packet.time, ack: packet.ack, players, ...wall };
}

// Separate infrequent state updates from motion. The worker advances this cache
// only after queueing the packet, and invalidates it on reconnect/backpressure.
export function encode(view, prior, now) {
  const { players, ack, time, wall, ...state } = view;
  const motion = [],
    meta = [];
  for (const p of players) {
    meta.push([p.alias, p.dead, p.gone, p.away, p.busy, p.low, p.doing]);
    if (p.x != null) motion.push([p.i, p.x, p.y, p.vx, p.vy, p.face, p.transition]);
  }
  const key = JSON.stringify([state, meta]);
  const moving = JSON.stringify([time, ack, motion, wall]);
  const full = !prior || key !== prior.key;
  if (!full && prior.moving === moving) return null;
  const refresh = full || now >= prior.next;
  return {
    key,
    moving,
    next: refresh ? now + 3000 : prior.next,
    packet: refresh ? view : { base: view.token, time, ack, motion, ...(wall === undefined ? {} : { wall }) },
  };
}
