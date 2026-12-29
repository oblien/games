import { tick } from '../mosslight/royale/match.js';

// Combat scenarios need a controlled line of sight. Complete the real
// deployment before arranging a gunfight on the meadow's straight road.
export function firingLane(s) {
  while (s.time < 16 && s.winner === null) tick(s, 0.025);
  for (const [i, p] of s.players.entries()) {
    if (p.chute || !p.grounded) throw Error('The deployment did not finish');
    const x = -2,
      z = i ? 0.5 : 19,
      yaw = i ? Math.PI : 0;
    Object.assign(p, { x, z, y: s.field.ground(x, z), yaw, pitch: 0 });
    Object.assign(p.control, { yaw, pitch: 0 });
  }
  return s;
}
