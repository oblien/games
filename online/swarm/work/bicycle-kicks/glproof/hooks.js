// The three places where our code takes over the original presentation module, without patching it.
// Proof of concept: verified with glproof/shot.mjs, not product code.
const RIG = 8208, KID_INDICES = 119892, D2R = Math.PI / 180;
export function installHooks({ gpu, host, gl, memory, game }) {
  const D = () => new DataView(memory().buffer), I = (p) => D().getInt32(p, true);
  const take = { camera: null, rig: null, extra: null, lens: null };
  // 1. Camera. canvas_resize is the first host call of a frame: the module has just written its camera and has not used it yet.
  const resize = gpu.canvas_resize;
  gpu.canvas_resize = (...a) => {
    const c = take.camera;
    if (c) { const p = I(I(game() + 64) + 20), d = D(); const put = (o, v) => d.setFloat64(p + o, v, true); put(248, c.x); put(256, c.z); if (c.pxPerM) put(264, c.pxPerM); put(272, Math.sin(c.pitch * D2R)); put(280, Math.cos(c.pitch * D2R)); put(288, c.dist); if (c.anchor) put(304, c.anchor); put(312, Math.cos(c.yaw * D2R)); put(320, Math.sin(c.yaw * D2R)); }
    return resize(...a);
  };
  // 2. Rig. The first 8,208 byte buffer updated in a frame holds joint mat4[8 * 15] for the kids (a second one drives the bags behind the goals).
  const update = gpu.buffer_update; let rigId = null; const second = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, second); gl.bufferData(gl.UNIFORM_BUFFER, RIG, gl.DYNAMIC_DRAW); const ids = gl.createBuffer();
  gpu.buffer_update = (id, off, ptr, len) => {
    if (len === RIG && (rigId ??= id) === id) { const r = new Float32Array(memory().buffer, ptr, RIG / 4); take.rig?.(r); if (take.extra) { const e = r.slice(); take.extra.pose(e); gl.bindBuffer(gl.UNIFORM_BUFFER, second); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, e); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, ids); gl.bufferData(gl.ARRAY_BUFFER, new Uint32Array(take.extra.ids), gl.DYNAMIC_DRAW); } }
    if (len === 496) take.lens?.(new Float32Array(memory().buffer, ptr, 124)); // camera, light, ball, contacts. [11] = frame.w = day 0 .. night 1
    update(id, off, ptr, len);
  };
  // 3. More than 8 bodies: repeat each kid draw (shadow, outline, paint) with the second rig.
  const draw = host.draw.bind(host);
  host.draw = (cur, FMT, go, tris, indexed) => {
    draw(cur, FMT, go, tris, indexed); if (!take.extra || !indexed || tris % (KID_INDICES / 3)) return;
    const swapped = []; for (const g of Object.values(cur.bg)) for (const k in g.b) if (g.b[k][0].size === RIG) { swapped.push([g, k, g.b[k]]); g.b[k] = [{ b: second, size: RIG }, 0, RIG]; }
    const v = cur.vb[1]; cur.vb[1] = [{ b: ids }, 0]; const n = take.extra.ids.length; draw(cur, FMT, () => gl.drawElementsInstanced(gl.TRIANGLES, KID_INDICES, gl.UNSIGNED_SHORT, cur.ib[1], n), n * KID_INDICES / 3, true); cur.vb[1] = v; for (const [g, k, o] of swapped) g.b[k] = o;
  };
  return take;
}
/** Applies a world transform f([x, y, z], isPoint) to the 14 bones of one body in a rig array. */
export function moveBody(rig, id, f) { for (let j = 0; j < 14; j++) { const o = (id * 15 + j) * 16; for (let c = 0; c < 4; c++) { const v = f([rig[o + c * 4], rig[o + c * 4 + 1], rig[o + c * 4 + 2]], c === 3); rig.set(v, o + c * 4); } } }
/** Turns one body around the vertical through (x, z). Heading: x axis = (cos h, sin h) in (x, z). */
export const turnBody = (rig, id, x, z, degrees) => { const c = Math.cos(degrees * D2R), s = Math.sin(degrees * D2R); moveBody(rig, id, ([a, b, d], pt) => { if (pt) { a -= x; d -= z; } const X = a * c - d * s, Z = a * s + d * c; return [pt ? X + x : X, b, pt ? Z + z : Z]; }); };
