// Sim space and world space. The painted street never turns: everybody attacks right (landscape) or up (portrait), so the view turns
// the players instead. A turn, never a mirror: left stays left for everybody. Frozen contract.
//
// Sim: x along the pitch, side 0 defends -x and attacks +x. z is to the right of somebody who looks along +x. y up.
// World: x right, z towards the viewer, y up. Pitch frame: like the sim but turned so that MY goal is at -length.
/** @param {{ side:0|1, portrait:boolean }} v   side of the person who watches */
export function createSpace({ side = 0, portrait = false } = {}) {
  const s = side === 1 ? -1 : 1;
  const space = {
    side, portrait,
    /** radians to add to a sim heading. Heading a: direction (cos a, sin a) in (x, z) */
    turn: (side === 1 ? Math.PI : 0) + (portrait ? -Math.PI / 2 : 0),
    x: (x, z) => (portrait ? z * s : x * s),
    z: (x, z) => (portrait ? -x * s : z * s),
    toWorld(p, out = {}) { out.x = space.x(p.x, p.z); out.z = space.z(p.x, p.z); return out; },
    toSim(p, out = {}) { const x = portrait ? -p.z : p.x, z = portrait ? p.x : p.z; out.x = x * s; out.z = z * s; return out; },
    yaw: (a) => a + space.turn,
    /** World -> pitch frame, for Scene.net */
    toPitch(p, out = {}) { const x = portrait ? -p.z : p.x, z = portrait ? p.x : p.z; out.x = x; out.z = z; return out; },
    /** Side of a goal in the pitch frame: -1 my own, +1 theirs */
    goal: (owner) => (owner === side ? -1 : 1),
    /** z of the sim as seen in the pitch frame (for the net) */
    pitchZ: (z) => z * s,
  };
  return space;
}
/** Shortest turn from a to b. */
export const turnTo = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
