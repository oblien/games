// Help for thumbs, only for touch and gamepad: turning gets slower close to a rival, and a release that was nearly right bends a little towards his body.
// Never to the head, never through cover, and never away from something the arrow would hit anyway. Pure functions, tested in test/kernel.test.mjs.
import { CFG } from '../config.js';
import { clamp, sight } from '../sim/collide.js';

const A = CFG.ASSIST, RAD = Math.PI / 180;

/**
 * Factor for the look speed: CFG.ASSIST.SLOW while the view points at a visible rival or within CONE degrees of him, 1 from one degree further out.
 * @param {{x:number,y:number,z:number,dx:number,dy:number,dz:number}} eye @param {{x:number,y:number,z:number}[]} foes as drawn
 */
export function lookHelp(map, cut, eye, foes) {
  let factor = 1;
  const flat = Math.hypot(eye.dx, eye.dz) || 1e-6;
  for (const f of foes) {
    const x = f.x - eye.x, z = f.z - eye.z, d = Math.hypot(x, z);
    if (d < 2 || d > 70) continue;
    const y = clamp(eye.y + (eye.dy / flat) * d, f.y + 0.2, f.y + CFG.BODY_H) - eye.y, len = Math.hypot(x, y, z);
    const angle = Math.acos(clamp((x * eye.dx + y * eye.dy + z * eye.dz) / len, -1, 1)) / RAD - Math.atan2(CFG.BODY_R, d) / RAD;
    if (angle > A.CONE + 1 || !sight(map, cut, eye.x, eye.y, eye.z, f.x, eye.y + y, f.z)) continue;
    factor = Math.min(factor, A.SLOW + (1 - A.SLOW) * clamp(angle - A.CONE, 0, 1));
  }
  return factor;
}

/**
 * Bend a release. foes carry how fast they walk, because the arrow has to meet them where they will be.
 * @param {{x:number,y:number,z:number}} body the shooter's feet @param {{yaw:number,pitch:number}} aim @param {number} speed of the arrow
 * @param {{x:number,y:number,z:number,vx?:number,vz?:number,hats?:any[]}[]} foes as drawn
 * @returns {{yaw:number,pitch:number}} aim itself when there is nothing to help
 */
export function bend(map, cut, body, aim, speed, foes) {
  const bx = body.x + Math.cos(aim.yaw) * CFG.BOW_OUT, by = body.y + CFG.BOW_Y, bz = body.z + Math.sin(aim.yaw) * CFG.BOW_OUT;
  const c = Math.cos(aim.yaw), s = Math.sin(aim.yaw), rise = Math.tan(aim.pitch);
  let best = null, least = Infinity;
  for (const f of foes) {
    const fly = Math.hypot(f.x - bx, f.z - bz) / (speed * Math.max(0.2, Math.cos(aim.pitch))), x = f.x + (f.vx || 0) * fly - bx, z = f.z + (f.vz || 0) * fly - bz;
    const ahead = x * c + z * s, side = -x * s + z * c, y = by + rise * ahead - f.y; // side: metres the body stands to the right of the line, y: height where the line passes
    if (ahead < 2 || ahead > 60) continue;
    const top = CFG.BODY_H + (f.hats?.length ?? 0) * CFG.HAT.SIZE;
    if (Math.abs(side) < CFG.BODY_R && y > 0 && y < top) return aim; // it hits already: body, head or tower, exactly where he pointed
    const wide = Math.max(0, Math.abs(side) - CFG.BODY_R), high = Math.max(0, y - CFG.HEAD_Y, -y), miss = Math.hypot(wide, high);
    if (miss > A.NEAR || miss >= least) continue;
    const to = clamp(y, 0.35, CFG.HEAD_Y - 0.25);
    if (!sight(map, cut, bx, by, bz, f.x, f.y + to, f.z)) continue;
    least = miss;
    const off = side - clamp(side, -CFG.BODY_R * 0.5, CFG.BODY_R * 0.5);
    best = { yaw: Math.atan2(off, ahead), pitch: Math.atan2(f.y + to - by, ahead) - aim.pitch };
  }
  if (!best) return aim;
  const size = Math.hypot(best.yaw * Math.cos(aim.pitch), best.pitch), k = Math.min(1, (A.BEND * RAD) / (size || 1));
  return { ...aim, yaw: aim.yaw + best.yaw * k, pitch: aim.pitch + best.pitch * k };
}
