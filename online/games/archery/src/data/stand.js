// The Hat Stand: a wooden tree with pegs. Scenery builds the tree around these pegs, the hat batch hangs the hats on them.
export const PEGS = 30;
/** Peg i (0 is the lowest) relative to the foot of the stand: position and the direction it points to. */
export function peg(i) {
  const n = i % PEGS, turn = n * 2.39996, up = n / (PEGS - 1), r = 1.05 - 0.62 * up;
  return { x: Math.cos(turn) * r, y: 0.75 + up * 2.75, z: Math.sin(turn) * r, yaw: -turn };
}
