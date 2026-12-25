// Camera maths shared by the shaders, the HUD and the particles. World: x right, y up, z towards the viewer at yaw 0, metres.
const RAD = Math.PI / 180;
/**
 * @typedef {object} Camera an orbit camera around a point on the ground
 * @property {number} x @property {number} z     focus on the ground, metres
 * @property {number} pitch   degrees, looking down is positive
 * @property {number} yaw     degrees. 0 looks towards -z, where the cafe is
 * @property {number} [roll]  degrees, comic tilt
 * @property {number} dist    metres from the focus to the eye
 * @property {number} span    metres visible across the screen width at the focus
 * @property {number} anchor  screen height of the focus, 0 top .. 1 bottom
 */

/** Camera -> what the module wants, for a canvas of w x h (any unit). */
export function toModule(cam, w, h, dusk) {
  const p = cam.pitch * RAD, y = (cam.yaw ?? 0) * RAD, r = (cam.roll ?? 0) * RAD;
  return { x: cam.x, z: cam.z, ppm: w / cam.span, dist: cam.dist, anchor: cam.anchor, dusk, sinPitch: Math.sin(p), cosPitch: Math.cos(p), sinYaw: Math.sin(y), cosYaw: Math.cos(y), sinRoll: Math.sin(r), cosRoll: Math.cos(r), w, h };
}
/** span for a vertical field of view in degrees. */
export const spanForFov = (fov, dist, w, h) => (2 * dist * Math.tan((fov * RAD) / 2) * w) / h;

/**
 * World point -> screen. Same formula as project() in the original GLSL.
 * @returns {{x:number,y:number,depth:number,scale:number,front:boolean}} x, y in the units of w and h, scale = units per metre at that depth
 */
export function project(m, x, y, z, out = {}) {
  const ox = x - m.x, oz = z - m.z, dx = ox * m.cosYaw + oz * m.sinYaw, dz = -ox * m.sinYaw + oz * m.cosYaw;
  const up = m.cosPitch * y - m.sinPitch * dz, depth = m.dist - m.cosPitch * dz - m.sinPitch * y;
  const kx = (2 * m.dist * m.ppm) / m.w, ky = (2 * m.dist * m.ppm) / m.h, d = Math.max(0.05, depth);
  const cx = (dx * m.cosRoll - up * m.sinRoll) * kx, cy = (up * m.cosRoll + dx * m.sinRoll) * ky + depth * (1 - 2 * m.anchor);
  out.x = (cx / d * 0.5 + 0.5) * m.w;
  out.y = (0.5 - (cy / d) * 0.5) * m.h;
  out.depth = depth;
  out.scale = (m.dist * m.ppm) / d;
  out.front = depth > 0.3;
  return out;
}
/** Where the eye is, and its axes. For billboards and sorting. */
export function eye(m) {
  const back = m.cosPitch * m.dist;
  return { x: m.x - m.sinYaw * back, y: m.sinPitch * m.dist, z: m.z + m.cosYaw * back, right: [m.cosYaw, 0, m.sinYaw], up: [m.sinPitch * m.sinYaw, m.cosPitch, -m.sinPitch * m.cosYaw] };
}
/** GLSL for our own layers: `vec4 bkProject(vec3 world)`, clip space of the module's flipped picture, depth compatible with its depth buffer. */
export const PROJECT_GLSL = /* glsl */ `
uniform vec4 uEye, uProj, uAngle, uFrame; uniform float uNear;
vec4 bkProject(vec3 p) {
  vec2 o = p.xz - uEye.xy; float dx = dot(o, uAngle.xy), dz = dot(o, vec2(-uAngle.y, uAngle.x));
  float up = uEye.w * p.y - uEye.z * dz, depth = uProj.z - uEye.w * dz - uEye.z * p.y;
  vec4 c = vec4((dx * uAngle.z - up * uAngle.w) * uProj.x, (up * uAngle.z + dx * uAngle.w) * uProj.y + depth * uProj.w, depth - uNear, depth);
  return vec4(c.x, -c.y, c.z * 2.0 - c.w, c.w);
}`;
/** Feeds PROJECT_GLSL from the 124 lens floats that a layer receives. */
export function setProjection(gl, at, lens, near) {
  gl.uniform4f(at.uEye, lens[0], lens[1], lens[2], lens[3]);
  gl.uniform4f(at.uProj, lens[4], lens[5], lens[6], lens[7]);
  gl.uniform4f(at.uFrame, lens[8], lens[9], lens[10], lens[11]);
  gl.uniform4f(at.uAngle, lens[16], lens[17], lens[18], lens[19]);
  gl.uniform1f(at.uNear, near);
}
