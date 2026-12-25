// Software renderer for looks in Node: draws a THREE.Scene with the actors' materials. Not shipped.
import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const sharp = require('sharp');
const G = '/home/games/online/games/nightfall/src/actors/';
const { tiles, svg, GRID } = await import(G + 'faces.js');
const { ZONE, HEAD } = await import(G + 'body.js');
export { sharp };

export async function atlas(size = 192) {
  const list = tiles();
  const text = list.map((ops, i) => `<g transform="translate(${(i % GRID) * 256} ${Math.floor(i / GRID) * 256})"><svg width="256" height="256" viewBox="0 0 256 256">${svg(ops)}</svg></g>`).join('');
  const { data, info } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${GRID * size}" height="${GRID * size}" viewBox="0 0 ${GRID * 256} ${GRID * 256}">${text}</svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const lin = new Float32Array(data.length);
  for (let i = 0; i < data.length; i += 4) { const a = data[i + 3] / 255; for (let k = 0; k < 3; k++) lin[i + k] = toLin(data[i + k] / 255) * a; lin[i + 3] = a; }
  return { w: info.width, h: info.height, size, data: lin };
}
const toLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), toS = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const step = (e, x) => (x < e ? 0 : 1), band = (x, a, b) => (x >= a && x <= b ? 1 : 0), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hexLin = (h) => { const n = parseInt(h.slice(1), 16); return [toLin(((n >> 16) & 255) / 255), toLin(((n >> 8) & 255) / 255), toLin((n & 255) / 255)]; };
const YELLOW = hexLin('#ffc928'), INK = hexLin('#0b1436'), SILVER = hexLin('#cfd9e8'), SOLE = hexLin('#5c3c17');
function sample(at, tile, u, v) {
  if (u < 0.01 || u > 0.99 || v < 0.01 || v > 0.99) return [0, 0, 0, 0];
  const x = ((tile % GRID) + u) * at.size - 0.5, y = (Math.floor(tile / GRID) + v) * at.size - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, out = [0, 0, 0, 0];
  for (const [i, j, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const o = (clamp(y0 + j, 0, at.h - 1) * at.w + clamp(x0 + i, 0, at.w - 1)) * 4; for (let k = 0; k < 4; k++) out[k] += at.data[o + k] * w; }
  return out;
}

/** One picture. views: camera, size. Returns raw rgb buffer (sRGB). */
export function draw(scene, camera, { width = 480, height = 480, ss: over = 2, background = '#17627e', at = null, key = [0.35, 0.8, 0.5], ambient = 0.42, sun = 0.75 } = {}) {
  const W = width * over, H = height * over, color = new Float32Array(W * H * 3), depth = new Float32Array(W * H).fill(Infinity), bg = hexLin(background);
  for (let i = 0; i < W * H; i++) { color[i * 3] = bg[0]; color[i * 3 + 1] = bg[1]; color[i * 3 + 2] = bg[2]; }
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix?.();
  const V = camera.matrixWorldInverse.copy(camera.matrixWorld).invert().elements, P = camera.projectionMatrix.elements, eye = [camera.matrixWorld.elements[12], camera.matrixWorld.elements[13], camera.matrixWorld.elements[14]];
  const kl = Math.hypot(...key), L = key.map((v) => v / kl);
  const jobs = [];
  scene.traverseVisible((m) => { if (m.isMesh && !m.userData.noPreview) jobs.push(m); });
  jobs.sort((a, b) => (a.material.transparent ? 1 : 0) - (b.material.transparent ? 1 : 0) || a.renderOrder - b.renderOrder);
  let tris = 0, draws = 0;
  for (const mesh of jobs) {
    const g = mesh.geometry, mat = mesh.material, pos = g.attributes.position, nor = g.attributes.normal, index = g.index, M = mesh.matrixWorld.elements, kind = mat.userData.kind ?? 'plain', ink = kind === 'ink' || kind === 'propInk';
    const tint = g.attributes.tint ?? g.attributes.color, zone = g.attributes.zone, hull = g.attributes.hull ?? nor, crowd = mesh.userData.crowd, uv = g.attributes.uv;
    const instances = crowd ? (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e6) : 1) : mesh.isInstancedMesh ? mesh.count : 1;
    draws++;
    const n = pos.count, clip = new Float32Array(n * 4), wn = new Float32Array(n * 3), wp = new Float32Array(n * 3), rows = new Int32Array(n);
    for (let q = 0; q < instances; q++) {
      const R = crowd?.data, WIDE = crowd?.width;
      for (let i = 0; i < n; i++) {
        let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = nor ? (ink ? hull : nor).getX(i) : 0, b = nor ? (ink ? hull : nor).getY(i) : 1, c = nor ? (ink ? hull : nor).getZ(i) : 0;
        if (crowd) {
          const row = g.isInstancedBufferGeometry ? g.attributes.row.getX(q) : g.attributes.row.getX(i), o = row * WIDE * 4, B = g.attributes.bone, Q = g.attributes.weight;
          rows[i] = row;
          let X = 0, Y = 0, Z = 0, A = 0, C = 0, D = 0;
          for (let k = 0; k < 3; k++) {
            const w = Q.getComponent(i, k); if (!w) continue;
            const s = o + B.getComponent(i, k) * 12;
            X += w * (R[s] * x + R[s + 1] * y + R[s + 2] * z + R[s + 3]); Y += w * (R[s + 4] * x + R[s + 5] * y + R[s + 6] * z + R[s + 7]); Z += w * (R[s + 8] * x + R[s + 9] * y + R[s + 10] * z + R[s + 11]);
            A += w * (R[s] * a + R[s + 1] * b + R[s + 2] * c); C += w * (R[s + 4] * a + R[s + 5] * b + R[s + 6] * c); D += w * (R[s + 8] * a + R[s + 9] * b + R[s + 10] * c);
          }
          x = X, y = Y, z = Z, a = A, b = C, c = D;
        } else {
          let E = M;
          if (mesh.isInstancedMesh) { const e = mesh.instanceMatrix.array.subarray(q * 16, q * 16 + 16); const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; x = X, y = Y, z = Z; const A = e[0] * a + e[4] * b + e[8] * c, BB = e[1] * a + e[5] * b + e[9] * c, CC = e[2] * a + e[6] * b + e[10] * c; a = A, b = BB, c = CC; }
          const X = E[0] * x + E[4] * y + E[8] * z + E[12], Y = E[1] * x + E[5] * y + E[9] * z + E[13], Z = E[2] * x + E[6] * y + E[10] * z + E[14], A = E[0] * a + E[4] * b + E[8] * c, BB = E[1] * a + E[5] * b + E[9] * c, CC = E[2] * a + E[6] * b + E[10] * c;
          x = X, y = Y, z = Z, a = A, b = BB, c = CC;
        }
        const l = Math.hypot(a, b, c) || 1; a /= l, b /= l, c /= l;
        wp[i * 3] = x, wp[i * 3 + 1] = y, wp[i * 3 + 2] = z, wn[i * 3] = a, wn[i * 3 + 1] = b, wn[i * 3 + 2] = c;
        const vx = V[0] * x + V[4] * y + V[8] * z + V[12], vy = V[1] * x + V[5] * y + V[9] * z + V[13], vz = V[2] * x + V[6] * y + V[10] * z + V[14];
        let cx = P[0] * vx + P[4] * vy + P[8] * vz + P[12], cy = P[1] * vx + P[5] * vy + P[9] * vz + P[13]; const cz = P[2] * vx + P[6] * vy + P[10] * vz + P[14], cw = P[3] * vx + P[7] * vy + P[11] * vz + P[15];
        if (ink) {
          const nx = V[0] * a + V[4] * b + V[8] * c, ny = V[1] * a + V[5] * b + V[9] * c; let dx = P[0] * nx, dy = P[5] * ny; const dl = Math.hypot(dx, dy) || 1, wide = mat.userData.wide?.value ?? 2.4;
          cx += (dx / dl) * wide * 2 / width * cw; cy += (dy / dl) * wide * 2 / height * cw;
        }
        clip[i * 4] = cx, clip[i * 4 + 1] = cy, clip[i * 4 + 2] = cz, clip[i * 4 + 3] = cw;
      }
      const count = index ? index.count : n, range = g.drawRange, from = range.start, to = Math.min(count, range.start + range.count);
      const back = mat.side === 1, both = mat.side === 2;
      for (let t = from; t + 2 < to; t += 3) {
        const i0 = index ? index.getX(t) : t, i1 = index ? index.getX(t + 1) : t + 1, i2 = index ? index.getX(t + 2) : t + 2;
        tris++;
        let list = [i0, i1, i2].map((i) => ({ i, c: [clip[i * 4], clip[i * 4 + 1], clip[i * 4 + 2], clip[i * 4 + 3]], b: [i === i0 ? 1 : 0, 0, 0] }));
        list[0].b = [1, 0, 0], list[1].b = [0, 1, 0], list[2].b = [0, 0, 1];
        const near = 0.02;
        if (list.every((v) => v.c[3] < near)) continue;
        if (list.some((v) => v.c[3] < near)) {
          const out = [];
          for (let k = 0; k < 3; k++) {
            const A = list[k], B = list[(k + 1) % 3], ia = A.c[3] >= near, ib = B.c[3] >= near;
            if (ia) out.push(A);
            if (ia !== ib) { const f = (near - A.c[3]) / (B.c[3] - A.c[3]); out.push({ c: A.c.map((v, j) => v + (B.c[j] - v) * f), b: A.b.map((v, j) => v + (B.b[j] - v) * f) }); }
          }
          list = out;
        }
        for (let k = 1; k + 1 < list.length; k++) tri(list[0], list[k], list[k + 1], i0, i1, i2);
      }
      function tri(A, B, C, i0, i1, i2) {
        const ax = (A.c[0] / A.c[3] * 0.5 + 0.5) * W, ay = (0.5 - A.c[1] / A.c[3] * 0.5) * H, bx = (B.c[0] / B.c[3] * 0.5 + 0.5) * W, by = (0.5 - B.c[1] / B.c[3] * 0.5) * H, cx = (C.c[0] / C.c[3] * 0.5 + 0.5) * W, cy = (0.5 - C.c[1] / C.c[3] * 0.5) * H;
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (!area) return;
        const front = area < 0;
        if (!both && front === back) return;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
        const wa = 1 / A.c[3], wb = 1 / B.c[3], wc = 1 / C.c[3], za = A.c[2] * wa, zb = B.c[2] * wb, zc = C.c[2] * wc;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5, u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w = 1 - u - v;
          if (u < 0 || v < 0 || w < 0) continue;
          const z = za * u + zb * v + zc * w, o = y * W + x;
          if (mat.depthTest !== false && z >= depth[o]) continue;
          const iw = u * wa + v * wb + w * wc, pa = (u * wa) / iw, pb = (v * wb) / iw, pc = (w * wc) / iw;
          const b0 = A.b[0] * pa + B.b[0] * pb + C.b[0] * pc, b1 = A.b[1] * pa + B.b[1] * pb + C.b[1] * pc, b2 = 1 - b0 - b1;
          const px4 = shade(i0, i1, i2, b0, b1, b2, x, y);
          if (!px4) continue;
          const al = px4[3];
          for (let k = 0; k < 3; k++) color[o * 3 + k] = color[o * 3 + k] * (mat.blending === 2 ? 1 : 1 - al) + px4[k] * al;
          if (mat.depthWrite !== false) depth[o] = z;
        }
      }
      function shade(i, j, k, a, b, c, sx, sy) {
        const at3 = (arr, s = 3) => [arr[i * s] * a + arr[j * s] * b + arr[k * s] * c, arr[i * s + 1] * a + arr[j * s + 1] * b + arr[k * s + 1] * c, arr[i * s + 2] * a + arr[j * s + 2] * b + arr[k * s + 2] * c];
        if (kind === 'ink' || kind === 'propInk') { if (crowd && crowd.data[rows[i] * crowd.width * 4 + 60 * 4 + 3] < 0.02) return null; const c4 = mat.userData.ink ? [mat.userData.ink.value.r, mat.userData.ink.value.g, mat.userData.ink.value.b] : INK; return [...c4, mat.transparent ? mat.opacity : 1]; }
        const N = at3(wn), l = Math.hypot(...N) || 1; N[0] /= l, N[1] /= l, N[2] /= l;
        const p = at3(wp), E = [eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]], el = Math.hypot(...E); E[0] /= el, E[1] /= el, E[2] /= el;
        const facing = N[0] * E[0] + N[1] * E[1] + N[2] * E[2];
        if (facing < 0 && (both || back)) N[0] *= -1, N[1] *= -1, N[2] *= -1;
        const T = tint ? at3(tint.array, tint.itemSize) : [1, 1, 1], nl = N[0] * L[0] + N[1] * L[1] + N[2] * L[2];
        const ramp = nl > 0.5 ? 1 : nl > 0.02 ? 0.62 + (nl > 0.46 ? 0.2 : 0) : 0.0;
        const vn = [V[0] * N[0] + V[4] * N[1] + V[8] * N[2], V[1] * N[0] + V[5] * N[1] + V[9] * N[2], V[2] * N[0] + V[6] * N[1] + V[10] * N[2]];
        const amb = [ambient * (0.86 + 0.14 * N[1]), ambient * (0.95 + 0.1 * N[1]), ambient * (1.12 + 0.1 * N[1])];
        const lit = (alb) => alb.map((v, q2) => v * (amb[q2] + sun * ramp));
        const rim = ss(0.32, 0.4, (1 - clamp(Math.abs(facing))) ** 2.6) * clamp(0.3 + 0.7 * ss(-0.25, 0.75, vn[1]));
        const spec = ss(0.962, 0.972, vn[0] * -0.38 + vn[1] * 0.62 + vn[2] * 0.685);
        if (kind === 'crowd') return crowdShade(T, N, p, lit, rim, spec, vn, i, j, k, a, b, c, sx, sy);
        if (kind === 'prop') { let alb = T; if (mat.userData.tone) alb = [T[0] * mat.userData.tone.value.r, T[1] * mat.userData.tone.value.g, T[2] * mat.userData.tone.value.b]; let out = lit(alb); const gl = zone ? zone.array[i] : 0; out = out.map((v) => v + spec * 0.55 * gl + rim * 0.1); if (gl > 1.5) out = alb.map((v) => v * 1.6); return [...out, mat.transparent ? mat.opacity : 1]; }
        if (mat.userData.preview) return mat.userData.preview(uv ? [uv.getX(i) * a + uv.getX(j) * b + uv.getX(k) * c, uv.getY(i) * a + uv.getY(j) * b + uv.getY(k) * c] : [0, 0], p, N, sx / W, sy / H, facing);
        let col = mat.color ? [mat.color.r, mat.color.g, mat.color.b] : [1, 0, 1];
        if (mat.vertexColors) col = col.map((v, q2) => v * T[q2]);
        if (mesh.instanceColor) col = col.map((v, q2) => v * mesh.instanceColor.array[q * 3 + q2]);
        if (!mat.isMeshBasicMaterial && !mat.isShaderMaterial) col = lit(col);
        return [...col, mat.transparent ? mat.opacity : 1];
      }
      function crowdShade(T, N, p, lit, rim, spec, vn, i, j, k, a, b, c, sx, sy) {
        const o = rows[i] * crowd.width * 4, R = crowd.data, tx = (n4) => [R[o + n4 * 4], R[o + n4 * 4 + 1], R[o + n4 * 4 + 2], R[o + n4 * 4 + 3]];
        const skin = tx(60), gill = tx(61), boot = tx(62), boot2 = tx(63), face = tx(64), lids = tx(65), suit = tx(66), misc = tx(67);
        const fade = skin[3]; if (fade < 1) { const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; if ((bayer[(sy & 3) * 4 + (sx & 3)] + 0.5) / 16 > fade) return null; }
        const z = Math.round(zone.array[i]), pa = pos.array, r = [pa[i * 3] * a + pa[j * 3] * b + pa[k * 3] * c, pa[i * 3 + 1] * a + pa[j * 3 + 1] * b + pa[k * 3 + 1] * c, pa[i * 3 + 2] * a + pa[j * 3 + 2] * b + pa[k * 3 + 2] * c];
        const f = paintOf(z, r, T, skin, gill, boot, boot2, suit, face, lids, misc, at);
        let out = lit(f.col).map((v, q2) => v + spec * f.gloss + rim * 0.22 + (f.glow?.[q2] ?? 0));
        if (lids[2] > 0) out = mix3(out, [1, 1, 1], lids[2]);
        if (suit[3] > 0) out = mix3(out, [rim * 0.35 + 0.012, 0.01, rim * 0.12 + 0.035], suit[3]).map((v, q2) => v + (f.glow?.[q2] ?? 0) * suit[3]);
        if (gill[3] > 0) { const lum = out[0] * 0.3 + out[1] * 0.5 + out[2] * 0.2; const e = rim; out = [out[0] * 0.35 + lum * 0.2 + e * 0.35, out[1] * 0.45 + lum * 0.35 + 0.1 + e * 0.9, out[2] * 0.5 + lum * 0.4 + 0.14 + e]; return [...out, clamp(0.42 + e * 0.5 + (f.ink ?? 0) * 0.4)]; }
        return [...out, 1];
      }
    }
  }
  // Down to size, to sRGB.
  const buf = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let k = 0; k < 3; k++) {
    let v = 0;
    for (let j = 0; j < over; j++) for (let i = 0; i < over; i++) { const q = color[((y * over + j) * W + x * over + i) * 3 + k]; v += toS(clamp(tone(q))); }
    buf[(y * width + x) * 3 + k] = Math.round((v / (over * over)) * 255);
  }
  return { buf, width, height, tris, draws };
}
const tone = (x) => (x < 0.76 ? x : 1 - 0.24 * Math.exp(-(x - 0.76) / 0.24)); // about like the neutral tone mapping

/** What the fragment shader paints, in the same order as shader.js. */
export function paintOf(z, r, T, skin, gill, boot, boot2, suit, face, lids, misc, at) {
  let col = suit.slice(0, 3), gloss = 0, glow = null, ink = 0;
  if (z === ZONE.suit) {
    if (r[1] > 0.4 && r[1] < 0.485) { col = YELLOW; if (r[1] < 0.412 || r[1] > 0.473) col = INK; else if (r[2] > 0 && Math.abs(r[0]) < 0.052) col = Math.abs(r[0]) > 0.036 ? INK : SILVER; else if (r[0] > 0.17) col = hexLin('#e09a12'); }
    else if (r[1] >= 0.485) { const s = Math.abs(Math.abs(r[0]) - 0.115); if (s < 0.024) col = YELLOW; else if (s < 0.034) col = INK; else if (r[2] > 0 && Math.abs(r[0]) < 0.009) col = SILVER; }
    if (r[1] > 0.752) col = mix3(col, [1, 1, 1], 0.12);
  } else if (z === ZONE.sleeve) { if (T[0] > 0.84) col = T[0] < 0.875 ? INK : mix3(col, [1, 1, 1], 0.1); }
  else if (z === ZONE.skin) { col = mix3(skin, gill, clamp(T[1])); col = mix3(col, [1, 1, 1], T[0]); gloss = 0.35; }
  else if (z === ZONE.head) {
    const d = [(r[0] - HEAD.x) / HEAD.rx, (r[1] - HEAD.y) / HEAD.ry, (r[2] - HEAD.z) / HEAD.rz], l = Math.hypot(...d); d[0] /= l, d[1] /= l, d[2] /= l;
    const lon = Math.atan2(d[0], d[2]), lat = Math.asin(clamp(d[1], -1, 1)), S = 0.62, u = 0.5 + (lon * HEAD.rx) / (2 * S), v = 0.5 - ((lat - 0.06) * HEAD.ry) / (2 * S);
    // A lighter muzzle, so that faces stay readable on dark skin.
    const muzzle = ss(1.25, 0.35, Math.hypot(lon * 0.85, (lat + 0.12) * 1.1));
    col = mix3(skin.slice(0, 3), mix3(skin, [1, 1, 1], 0.55), muzzle * misc[0]);
    if (at && d[2] > 0.02) {
      const m = sample(at, 12 + face[1], u, v);
      col = [col[0] * (1 - m[3]) + m[0], col[1] * (1 - m[3]) + m[1], col[2] * (1 - m[3]) + m[2]];
      ink = m[3];
      const eu = u - face[2] * 0.035, ev = 0.4531 + (v + face[3] * 0.03 - 0.4531) / Math.max(0.07, lids[0]);
      const e = sample(at, lids[1] > 0.5 ? 24 : face[0], eu, lids[1] > 0.5 ? v : ev);
      if (lids[1] > 0.5) { glow = [e[0] * 2.4, e[1] * 2.4, e[2] * 2.4]; col = mix3(col, [0, 0, 0], e[3]); } else col = [col[0] * (1 - e[3]) + e[0], col[1] * (1 - e[3]) + e[1], col[2] * (1 - e[3]) + e[2]];
      ink = Math.max(ink, e[3]);
    }
    gloss = 0.75 * (1 - ink);
  } else if (z === ZONE.gill) { col = mix3(gill, [gill[0] * 0.45, gill[1] * 0.42, gill[2] * 0.5], T[0] * 0.55); col = mix3(col, skin, 0.3 * (1 - T[1])); gloss = 0.35; }
  else if (z === ZONE.boot) {
    col = boot.slice(0, 3);
    if (boot[3] > 0.5 && boot[3] < 1.5) { if (((r[1] * 0.75 + r[2] * 0.35 + 1) * 9) % 1 > 0.5) col = boot2.slice(0, 3); }
    if (boot[3] > 1.5) { const h = Math.floor(r[0] * 16) + Math.floor(r[1] * 16) * 3 + Math.floor(r[2] * 16) * 7; col = ((h % 2) + 2) % 2 ? boot2.slice(0, 3) : col; }
    if (r[1] > 0.262) col = r[1] < 0.27 ? INK : mix3(col, [1, 1, 1], 0.18);
    if (r[1] < 0.034) col = SOLE; else if (r[1] < 0.043) col = INK;
    if (at && r[1] > 0.1 && r[2] > 0.03) { const s = sample(at, 25 + boot2[3], 0.5 + (Math.abs(r[0]) - 0.16) * (r[0] > 0 ? 1 : -1) / 0.2, 0.5 + (r[2] - 0.155) / 0.2); col = mix3(col, INK, s[3] * 0.9); }
    gloss = 0.8;
  } else if (z === ZONE.leg) col = mix3(col, [0, 0, 0], 0.12);
  else if (z >= 7) { col = T; gloss = z === 8 ? 0.9 : 0.35; if (z === 9) glow = T.map((v) => v * 1.4); }
  return { col, gloss, glow, ink };
}

/** Several pictures in a grid with captions. */
export async function sheet(pictures, cols, file, { caption = 20, quality = 88 } = {}) {
  const w = pictures[0].width, h = pictures[0].height + caption, rows = Math.ceil(pictures.length / cols), layers = [];
  for (const [i, p] of pictures.entries()) {
    layers.push({ input: p.buf, raw: { width: p.width, height: p.height, channels: 3 }, left: (i % cols) * w, top: Math.floor(i / cols) * h + caption });
    if (caption && p.name) layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${caption}"><text x="6" y="${caption - 6}" font-family="sans-serif" font-size="13" fill="#fff">${p.name}</text></svg>`), left: (i % cols) * w, top: Math.floor(i / cols) * h });
  }
  await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: '#0b1436' } }).composite(layers).jpeg({ quality }).toFile(file);
}
