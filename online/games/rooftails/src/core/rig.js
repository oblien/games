// Where the camera stands and what the crosshair points at. Rules check shots against the same numbers the player sees.
import { clamp, lookDir, right } from './math.js';
import { CATS, KINDS, PATROL } from './tables.js';

export const PITCH = [-1.25, 1.1];
/**
 * @param {{role:string, kind:number, locked:boolean, x:number, y:number, z:number, zoom:number, portrait:boolean, mover:number}} me zoom 0..1
 * @param {number} yaw @param {number} pitch look angles
 * @param {import('./space.js').Space} space
 * @returns {{camera:import('./types.js').Camera, aim:{x:number,y:number,z:number,dx:number,dy:number,dz:number}}}
 *   aim starts beside the shooter's head, so nothing between camera and player is ever hit
 */
export function cameraRig(me, yaw, pitch, space) {
  pitch = clamp(pitch, PITCH[0], PITCH[1]);
  const [dx, dy, dz] = lookDir(yaw, pitch), [rx, rz] = right(yaw), gun = me.role === 'patrol', k = me.kind >= 0 ? KINDS[me.kind] : null;
  const height = gun ? 0.74 : k ? Math.min(1.5, k.h * 0.62 + 0.3) : 0.5, side = gun ? 0.42 : 0;
  let boom = gun ? (me.portrait ? 2.7 : CATS.patrol.boom) * (1 - 0.35 * me.zoom) : k ? k.boom * (me.locked ? 1.25 : 1) : CATS[me.role]?.boom ?? 2.86;
  const skip = me.mover, look = { floors: true, props: false, radius: 0.12, skip };
  // Shoulder first, so the crosshair never starts inside a wall.
  let px = me.x, py = me.y + height, pz = me.z;
  if (side) {
    const free = Math.min(side, space.ray(px, py, pz, rx, 0, rz, side + 0.1, look).t - 0.02);
    px += rx * Math.max(0, free);
    pz += rz * Math.max(0, free);
  }
  boom = Math.max(0.35, Math.min(boom, space.ray(px, py, pz, -dx, -dy, -dz, boom + 0.1, look).t - 0.06));
  const fov = (me.portrait ? 68 : 56) * (1 - (1 - PATROL.zoom) * (gun ? me.zoom : 0));
  return {
    camera: { x: px - dx * boom, y: py - dy * boom, z: pz - dz * boom, yaw, pitch, fov, zoom: me.zoom, boom },
    aim: { x: px, y: py, z: pz, dx, dy, dz },
  };
}
