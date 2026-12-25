import {
  STYLIZED,
  stylizedSky,
  SKY_SUN
} from '../shared/style.js';
import {
  plantWoodland
} from './woodland.js';
import {
  castleStone,
  finish,
  stoneFaceUV
} from '../shared/oldcity.js';
import {
  groundCover,
  meadowFloor
} from './meadow.js';
export {
  groundCover
};
// OWNER: polish role (tonight). Merged-geometry builder + medieval building kit (houses, walls, towers, stalls),
// leafy trees, sky dome, clouds and hills. Shared by the town hub and the war arena so both look like one world.
// Everything static is merged per material: a whole town is ~15 draw calls.
import THREE from '../shared/three.js';
import {
  makeRng
} from '../shared/textures.js';
import {
  flowers
} from './garden.js';
import {
  timberTex,
  awningTex,
  atlasTex,
  atlasUV,
  ATLAS,
  ivyTex
} from './textures.js';

const WHITE = [1, 1, 1];
const AO_K = 0.58; // colour multiplier at the foot of a wall (contact shading)
// Phones (coarse pointer) skip bump maps and get lighter tree models.
const LOW = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const hex = h => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};

/** Geometry builder: local frame (x, y, z, rotY), parts per material key, world-metre UVs, vertex colours. */
export function createBuilder({
  cutStone = false
} = {}) {
  const parts = new Map();
  let fx = 0,
    fy = 0,
    fz = 0,
    fc = 1,
    fs = 0;
  const stack = [];
  const part = k => {
    let p = parts.get(k);
    if (!p) parts.set(k, p = {
      pos: [],
      nor: [],
      uv: [],
      col: []
    });
    return p;
  };
  const W = (x, y, z) => [fx + x * fc + z * fs, fy + y, fz - x * fs + z * fc];
  const B = {
    lanterns: [],
    frame(x = 0, y = 0, z = 0, rot = 0) {
      fx = x;
      fy = y;
      fz = z;
      fc = Math.cos(rot);
      fs = Math.sin(rot);
      return B;
    },
    push() {
      stack.push([fx, fy, fz, fc, fs]);
      return B;
    },
    pop() {
      [fx, fy, fz, fc, fs] = stack.pop();
      return B;
    },
    /** Move the frame to a local point and rotate it further. */
    sub(x, y, z, rot = 0) {
      const w = W(x, y, z),
        c = Math.cos(rot),
        s = Math.sin(rot);
      [fx, fy, fz] = w;
      const nc = fc * c - fs * s,
        ns = fs * c + fc * s;
      fc = nc;
      fs = ns;
      return B;
    },
    world: W,
    tri(k, a, b, c, ua, ub, uc, col = WHITE, colB = col, colC = col) {
      const p = part(k),
        A = W(...a),
        Bv = W(...b),
        C = W(...c);
      const ux = Bv[0] - A[0],
        uy = Bv[1] - A[1],
        uz = Bv[2] - A[2],
        vx = C[0] - A[0],
        vy = C[1] - A[1],
        vz = C[2] - A[2];
      let nx = uy * vz - uz * vy,
        ny = uz * vx - ux * vz,
        nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-8) return; // zero-size (e.g. collapsed by a clip): no normal, so its pixels would shade to NaN
      nx /= l;
      ny /= l;
      nz /= l;
      p.pos.push(...A, ...Bv, ...C);
      p.uv.push(...ua, ...ub, ...uc);
      for (let i = 0; i < 3; i++) p.nor.push(nx, ny, nz);
      p.col.push(col[0], col[1], col[2], colB[0], colB[1], colB[2], colC[0], colC[1], colC[2]);
    },
    /** a,b,c,d counter-clockwise seen from the front; uv = [u0,v0,u1,v1] (a=u0v0, b=u1v0, c=u1v1, d=u0v1).
     *  colTop (optional) tints c,d: a vertical gradient (used for contact darkening at the foot of walls). */
    quad(k, a, b, c, d, uv = [0, 0, 1, 1], col, colTop) {
      const [u0, v0, u1, v1] = uv, cb = col || WHITE, ct = colTop || cb;
      B.tri(k, a, b, c, [u0, v0], [u1, v0], [u1, v1], cb, cb, ct);
      B.tri(k, a, c, d, [u0, v0], [u1, v1], [u0, v1], cb, ct, ct);
    },
    /** Axis-aligned (in the local frame) box. o: {su, sv, vBase, bay, v:[v0,v1], col, top, bottom, faces:'+x-x+z-z'}.
     *  With cutStone, each stone box is a single block unless o.courses requests masonry. */
    box(k, x0, y0, z0, x1, y1, z1, o = {}) {
      const face = cutStone && k === 'stone' && !o.courses ? stoneFaceUV : null;
      const su = o.su || 1,
        sv = o.sv || su,
        vb = o.vBase != null ? o.vBase : y0,
        col = o.col || WHITE;
      const faces = o.faces || '+x-x+z-z';
      const v = face ? [face[1], face[3]] : o.v;
      const V = y => v ? v[0] + (v[1] - v[0]) * (y - y0) / ((y1 - y0) || 1) : (y - vb) / sv;
      const U = len => (o.bay ? Math.max(1, Math.round(len / o.bay)) : len / su);
      // Contact shading: faces standing on the ground darken towards their foot (fake ambient occlusion, free at runtime).
      const ao = o.ao !== false && y0 < 0.06 && y1 - y0 > 0.25,
        band = Math.min(1.3, (y1 - y0) * 0.6),
        dark = col.map(c => c * AO_K);
      const side = (f, len) => {
        const emit = (ya, yb, ca, cb) => {
          const uv = [face ? face[0] : 0, V(ya), face ? face[2] : U(len), V(yb)];
          if (f === '+z') B.quad(k, [x0, ya, z1], [x1, ya, z1], [x1, yb, z1], [x0, yb, z1], uv, ca, cb);
          else if (f === '-z') B.quad(k, [x1, ya, z0], [x0, ya, z0], [x0, yb, z0], [x1, yb, z0], uv, ca, cb);
          else if (f === '+x') B.quad(k, [x1, ya, z1], [x1, ya, z0], [x1, yb, z0], [x1, yb, z1], uv, ca, cb);
          else B.quad(k, [x0, ya, z0], [x0, ya, z1], [x0, yb, z1], [x0, yb, z0], uv, ca, cb);
        };
        if (!ao) emit(y0, y1, col, col);
        else if (y1 - y0 <= band * 1.4) emit(y0, y1, dark, col);
        else {
          emit(y0, y0 + band, dark, col);
          emit(y0 + band, y1, col, col);
        }
      };
      if (faces.includes('+z')) side('+z', x1 - x0);
      if (faces.includes('-z')) side('-z', x1 - x0);
      if (faces.includes('+x')) side('+x', z1 - z0);
      if (faces.includes('-x')) side('-x', z1 - z0);
      if (o.top !== false) B.quad(o.topKey || k, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], face || [x0 / su, -z1 / su, x1 / su, -z0 / su], o.topCol || col);
      if (o.bottom) B.quad(k, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], face || [0, 0, (x1 - x0) / su, (z1 - z0) / su], col);
    },
    /** Gable roof, ridge along local x. L = length, D = half depth at eave, ye = eave y. Undersides in `under`. */
    gable(k, cx, cz, L, D, ye, pitch, col, under = 'wood', ridgeCol) {
      const h = D * Math.tan(pitch),
        yr = ye + h,
        x0 = cx - L / 2,
        x1 = cx + L / 2,
        sl = Math.hypot(D, h);
      B.quad(k, [x0, ye, cz + D], [x1, ye, cz + D], [x1, yr, cz], [x0, yr, cz], [x0 / 2, 0, x1 / 2, sl / 2], col);
      B.quad(k, [x1, ye, cz - D], [x0, ye, cz - D], [x0, yr, cz], [x1, yr, cz], [x0 / 2, 0, x1 / 2, sl / 2], col);
      const t = 0.12;
      B.quad(under, [x1, ye - t, cz + D], [x0, ye - t, cz + D], [x0, yr - t, cz], [x1, yr - t, cz], [0, 0, L / 2, sl / 2]);
      B.quad(under, [x0, ye - t, cz - D], [x1, ye - t, cz - D], [x1, yr - t, cz], [x0, yr - t, cz], [0, 0, L / 2, sl / 2]);
      // fascia boards along the eaves and verges
      B.box(under, x0, ye - t - 0.02, cz + D - 0.08, x1, ye + 0.04, cz + D + 0.02, {
        su: 2,
        top: false
      });
      B.box(under, x0, ye - t - 0.02, cz - D - 0.02, x1, ye + 0.04, cz - D + 0.08, {
        su: 2,
        top: false
      });
      B.box(k, x0 - 0.05, yr - 0.08, cz - 0.16, x1 + 0.05, yr + 0.16, cz + 0.16, {
        su: 1,
        col: ridgeCol || col.map(c => c * 0.75)
      });
      return yr;
    },
    /** Triangle wall closing a gable at local x = X (facing +x if dir>0). */
    gableEnd(k, X, D, ye, yr, dir, o = {}) {
      const su = o.su || 2.4,
        sv = o.sv || 2.8,
        vb = o.vBase != null ? o.vBase : ye,
        col = o.col || WHITE,
        v = y => (y - vb) / sv;
      if (dir > 0) B.tri(k, [X, ye, D], [X, ye, -D], [X, yr, 0], [0, v(ye)], [2 * D / su, v(ye)], [D / su, v(yr)], col);
      else B.tri(k, [X, ye, -D], [X, ye, D], [X, yr, 0], [0, v(ye)], [2 * D / su, v(ye)], [D / su, v(yr)], col);
    },
    /** Add any three.js geometry (transformed by the frame + local offset/rotation). */
    geo(k, g, x = 0, y = 0, z = 0, rot = 0, col = WHITE, uvScale = 1, ao = false) {
      const src = g.index ? g.toNonIndexed() : g,
        P = src.attributes.position,
        N = src.attributes.normal,
        UV = src.attributes.uv;
      const p = part(k),
        c = Math.cos(rot),
        s = Math.sin(rot);
      for (let i = 0; i < P.count; i++) {
        const lx = P.getX(i),
          lz = P.getZ(i),
          nx = N.getX(i),
          nz = N.getZ(i);
        const w = W(x + lx * c + lz * s, y + P.getY(i), z - lx * s + lz * c);
        p.pos.push(...w);
        const wx = nx * c + nz * s,
          wz = -nx * s + nz * c;
        p.nor.push(wx * fc + wz * fs, N.getY(i), -wx * fs + wz * fc);
        p.uv.push(UV ? UV.getX(i) * uvScale : 0, UV ? UV.getY(i) * uvScale : 0);
        const f = ao ? Math.min(1, AO_K + (1 - AO_K) * Math.max(0, w[1]) / 1.3) : 1;
        p.col.push(col[0] * f, col[1] * f, col[2] * f);
      }
      if (src !== g) src.dispose();
    },
    /** Flat polygon on the ground (disc), top-facing, world-metre UVs / su. */
    disc(k, cx, cz, r, y, seg = 40, su = 6, col) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2,
          a1 = (i + 1) / seg * Math.PI * 2;
        const p0 = [cx, y, cz],
          p1 = [cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r],
          p2 = [cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r];
        const uv = q => [q[0] / su, -q[2] / su];
        B.tri(k, p0, p1, p2, uv(p0), uv(p1), uv(p2), col);
      }
    },
    ring(k, cx, cz, r0, r1, y, seg = 40, su = 2, col) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2,
          a1 = (i + 1) / seg * Math.PI * 2;
        const P = (r, a) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r],
          uv = q => [q[0] / su, -q[2] / su];
        const a = P(r0, a0),
          b = P(r0, a1),
          c = P(r1, a1),
          d = P(r1, a0);
        B.tri(k, a, b, c, uv(a), uv(b), uv(c), col);
        B.tri(k, a, c, d, uv(a), uv(c), uv(d), col);
      }
    },
    /** Build one Mesh per material key. mats: {key: Material}; noShadow: keys that don't cast. */
    build(mats, {
      noCast = [],
      noReceive = []
    } = {}) {
      const out = [];
      for (const [k, p] of parts) {
        if (!p.pos.length) continue;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
        g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mats[k] || mats.plain);
        m.name = 'town-' + k;
        m.castShadow = !noCast.includes(k);
        m.receiveShadow = !noReceive.includes(k);
        m.matrixAutoUpdate = false;
        m.updateMatrix();
        out.push(m);
      }
      parts.clear();
      return out;
    },
  };
  return B;
}

/** The shared material set (one instance per scene build). Bump maps reuse the colour canvases (desktop only). */
export function townMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0,
    ...o
  });
  const bump = (t, s) => (LOW ? {} : {
    bumpMap: t,
    bumpScale: s
  });
  const timberT = timberTex();
  return {
    stone: castleStone(),
    timber: std({
      map: timberT,
      ...bump(timberT, .33)
    }),
    roof: finish(std({
      roughness: .74
    }), 'slate', .57),
    wood: finish(std({
      roughness: .86
    }), 'oak', .68),
    dirt: finish(std({
      roughness: 1
    }), 'earth', .48),
    // Paving faces the sun directly. Keep the ground markings visible.
    cobble: castleStone({
      color: 0xdcdcdc
    }),
    grass: meadowFloor(),
    awning: std({
      map: awningTex(),
      side: THREE.DoubleSide,
      roughness: 0.95
    }),
    sign: std({
      map: atlasTex(),
      side: THREE.DoubleSide,
      alphaTest: 0.5
    }),
    ivy: std({
      map: ivyTex(),
      side: THREE.DoubleSide,
      alphaTest: 0.45,
      roughness: 0.85
    }),
    plain: std({}),
    iron: std({
      color: 0x2b2622,
      roughness: 0.55,
      metalness: 0.5
    }),
    glass: std({
      color: 0x3a4a58,
      roughness: 0.2,
      metalness: 0.3,
      emissive: 0xff9225,
      emissiveIntensity: .45
    }),
    glow: std({
      color: 0xffd28a,
      emissive: 0xffb04a,
      emissiveIntensity: 1.6
    }),
    water: std({
      color: 0x19d7d9,
      emissive: 0x00575f,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.85
    }),
  };
}

export const PALETTE = {
  roofs: ['#e8f1ff', '#c7d0de', '#fff7f2', '#c3d8eb', '#efe6d7'].map(hex),
  plaster: ['#ffffff', '#fff3df', '#ffeccc', '#f6efe6', '#fbe7d6'].map(hex),
  stone: ['#fff6ea', '#ffeedd', '#f4ece2'].map(hex),
};

/**
 * A medieval house. Local frame: front faces +z, centred on origin, ground at y=0.
 * h = {w, d, floors (1-2 timber floors), roof, plaster, stone, chimney:bool, dormer:bool, door:x, sign:'bow'|..., lantern:bool}
 */
export function house(B, h) {
  const {
    w,
    d
  } = h, G = h.ground || 3.0, F = 2.8, J = 0.3, floors = h.floors || 1;
  const roofCol = h.roof || PALETTE.roofs[0],
    plCol = h.plaster || WHITE,
    stCol = h.stone || WHITE;
  if (!h.shop) B.box('stone', -w / 2, 0, -d / 2, w / 2, G, d / 2, {
    courses: true,
    su: 2,
    col: stCol,
    top: false
  });
  // jetty sill beam
  B.box('wood', -w / 2 - 0.05, G, -d / 2 - J - 0.05, w / 2 + 0.05, G + 0.22, d / 2 + J + 0.05, {
    su: 2,
    bottom: true
  });
  let y = G + 0.22;
  for (let i = 0; i < floors; i++) {
    B.box('timber', -w / 2, y, -d / 2 - J, w / 2, y + F, d / 2 + J, {
      bay: 2.4,
      sv: F,
      vBase: y,
      col: plCol,
      top: false
    });
    y += F;
  }
  const D0 = d / 2 + J,
    pitch = h.pitch || 0.95;
  const yr = y + D0 * Math.tan(pitch);
  B.gableEnd('timber', w / 2, D0, y, yr, 1, {
    col: plCol,
    vBase: y
  });
  B.gableEnd('timber', -w / 2, D0, y, yr, -1, {
    col: plCol,
    vBase: y
  });
  const over = 0.55,
    oh = over * Math.tan(pitch);
  B.gable('roof', 0, 0, w + 0.7, D0 + over, y - oh, pitch, roofCol);
  if (!h.shop) {
    // door + ground floor windows on the front
    const dz = d / 2,
      dx = h.door != null ? h.door : -w / 4;
    B.box('wood', dx - 0.65, 0, dz - 0.05, dx + 0.65, 2.3, dz + 0.1, {
      su: 1.3,
      sv: 2.3,
      col: hex('#e0b890')
    });
    B.box('stone', dx - 0.85, 2.3, dz - 0.02, dx + 0.85, 2.6, dz + 0.16, {
      su: 1,
      col: hex('#d9d0c4')
    });
    for (const wx of h.windows || [w / 4]) {
      B.box('wood', wx - 0.75, 0.9, dz - 0.02, wx + 0.75, 2.2, dz + 0.06, {
        su: 1
      });
      if (h.leaded) B.quad('pane', [wx - .6, 1, dz + .08], [wx + .6, 1, dz + .08], [wx + .6, 2.1, dz + .08], [wx - .6, 2.1, dz + .08]);
      else B.box('glass', wx - 0.6, 1.0, dz + 0.06, wx + 0.6, 2.1, dz + 0.08, {
        top: false
      });
      B.box('wood', wx - 0.6, 1.53, dz + 0.08, wx + 0.6, 1.57, dz + 0.1, {
        top: false
      });
      B.box('wood', wx - 0.02, 1.0, dz + 0.08, wx + 0.02, 2.1, dz + 0.1, {
        top: false
      });
    }
    // dressing: stone plinth, painted shutters, window flower boxes, ivy, a barrel by the door (seeded per house)
    const wp = B.world(0, 0, 0),
      hr = makeRng(1 + Math.abs(Math.floor(wp[0] * 31 + wp[2] * 17)) % 99991),
      detail = h.lantern !== false;
    B.box('stone', -w / 2 - 0.07, 0, -d / 2 - 0.07, w / 2 + 0.07, 0.45, d / 2 + 0.07, {
      courses: true,
      su: 2,
      col: stCol.map(c => c * 0.82)
    });
    if (detail) {
      const paint = SHUTTERS[Math.floor(hr() * SHUTTERS.length)];
      for (const wx of h.windows || [w / 4]) {
        for (const sx of [-1, 1]) B.box('wood', wx + sx * 0.8 - (sx < 0 ? 0.58 : 0), 0.95, dz + 0.02, wx + sx * 0.8 + (sx > 0 ? 0.58 : 0), 2.15, dz + 0.08, {
          su: 0.45,
          col: paint,
          top: false
        });
        B.box('wood', wx - 0.82, 0.72, dz + 0.04, wx + 0.82, 0.94, dz + 0.36, {
          su: 0.8,
          col: hex('#8a6040')
        });
        flowers(B, wx - 0.7, 0.98, dz + 0.2, 1.4, 8, hr);
      }
      if (hr() < 0.55) barrel(B, dx + Math.sign(dx || 1) * 1.2, dz + 0.45, hr() * 6);
      if (hr() < 0.3) crate(B, dx + Math.sign(dx || 1) * 1.95, dz + 0.38, 0.62, hr() * 0.5);
    }
    if (hr() < 0.45) { // ivy climbing one gable side
      const sx = hr() < 0.5 ? -1 : 1,
        zc = (hr() - 0.5) * d * 0.5;
      for (let i = 0; i < 3; i++) {
        // Match the blade proportions and grow across the sill beam and plinth.
        const aspect = .44 + hr() * .12,
          top = 2.5 + hr() * G;
        const half = top * aspect * .5,
          limit = d * .5 - half;
        const z = Math.max(-limit, Math.min(limit, zc + (i - 1) * .88));
        const x = sx * (w * .5 + .083 + i * .016),
          a = z + sx * half,
          b = z - sx * half;
        const uv = i === 1 ? [1, 0, 0, 1] : [0, 0, 1, 1];
        B.quad('ivy', [x, 0, a], [x, 0, b], [x, top, b], [x, top, a], uv, [.56, .55, .39], [1, .96, .73]);
      }
    }
    if (h.backWindows)
      for (const wx of [-w / 4, w / 4]) B.box('glass', wx - 0.5, 1.1, -dz - 0.08, wx + 0.5, 2.0, -dz + 0.01, {
        top: false
      });
  }
  // chimney
  if (h.chimney !== false) {
    const cx = h.chimneyX != null ? h.chimneyX : w / 2 - 1.0,
      cz = -D0 * 0.35;
    B.box('stone', cx - 0.45, y - 1, cz - 0.45, cx + 0.45, yr + 1.0, cz + 0.45, {
      courses: true,
      su: 2,
      col: stCol,
      top: false
    });
    B.box('stone', cx - 0.55, yr + 1.0, cz - 0.55, cx + 0.55, yr + 1.2, cz + 0.55, {
      su: 2,
      col: hex('#cfc6b8')
    });
  }
  // dormer on the front slope
  if (h.dormer) {
    const zf = D0 * 0.42,
      yb = y + (D0 - zf) * Math.tan(pitch) - 0.15,
      dw = 1.7,
      dh = 1.5;
    B.box('timber', h.dormerX - dw / 2, yb, zf - 2.2, h.dormerX + dw / 2, yb + dh, zf, {
      v: [0.28, 0.86],
      col: plCol,
      top: false,
      faces: '+z+x-x'
    });
    B.push().sub(h.dormerX, 0, zf - 1.1, Math.PI / 2);
    B.gable('roof', 0, 0, 2.6, dw / 2 + 0.25, yb + dh - 0.15, 0.85, roofCol);
    B.gableEnd('timber', -1.1, dw / 2, yb + dh, yb + dh + (dw / 2) * Math.tan(0.85), -1, {
      col: plCol,
      vBase: yb + dh
    });
    B.pop();
  }
  // hanging sign on an iron bracket, perpendicular to the wall
  if (!h.shop && h.sign) {
    const dz = d / 2,
      sx = h.signX ?? ((h.door ?? -w / 4) + 1.6),
      sy = G - 0.15,
      out = 1.25;
    B.box('iron', sx - 0.04, sy, dz, sx + 0.04, sy + 0.08, dz + out, {});
    B.box('iron', sx - 0.03, sy - 0.5, dz, sx + 0.03, sy, dz + 0.06, {});
    const uv = atlasUV(ATLAS[h.sign]),
      z0 = dz + 0.15,
      z1 = dz + out - 0.05,
      top = sy - 0.05,
      bot = top - 0.58;
    B.quad('sign', [sx, bot, z0], [sx, bot, z1], [sx, top, z1], [sx, top, z0], [uv[2], uv[1], uv[0], uv[3]]);
  }
  if (!h.shop && h.lantern !== false) lantern(B, (h.door ?? -w / 4) + 1.0, 2.45, d / 2, true);
  return {
    eave: y,
    ridge: yr
  };
}

/** A lantern. wall=true: bracket on a wall at local z (facing +z). Otherwise a free-standing post at (x, z). */
export function lantern(B, x, y, z, wall) {
  if (wall) {
    B.box('iron', x - 0.03, y + 0.36, z, x + 0.03, y + 0.42, z + 0.4, {});
    z += 0.4;
  } else {
    B.box('iron', x - 0.07, 0, z - 0.07, x + 0.07, 2.9, z + 0.07, {});
    B.box('stone', x - .16, 0, z - .16, x + .16, .22, z + .16, {
      col: hex('#ebd2aa')
    });
    B.box('iron', x - .11, .22, z - .11, x + .11, .42, z + .11);
    for (const h of [.42, 2.58, 2.88]) B.box('plain', x - .095, h, z - .095, x + .095, h + .055, z + .095, {
      col: hex('#cc9649')
    });
    B.box('iron', x - 0.03, 2.8, z - 0.03, x + 0.45, 2.86, z + 0.03, {});
    B.box('iron', x + .382, 2.64, z - .018, x + .418, 2.82, z + .018);
    x += 0.4;
    y = 2.3;
  }
  const brass = hex('#e0aa55');
  B.box('iron', x - .145, y + .285, z - .145, x + .145, y + .32, z + .145);
  B.box('glow', x - .108, y, z - .108, x + .108, y + .285, z + .108);
  B.box('iron', x - .122, y - .04, z - .122, x + .122, y, z + .122);
  for (const dx of [-.106, .106])
    for (const dz of [-.106, .106])
      B.box('iron', x + dx - .012, y, z + dz - .012, x + dx + .012, y + .285, z + dz + .012, {
        top: false
      });
  const cap = new THREE.CylinderGeometry(.05, .208, .093, 4).rotateY(Math.PI / 4);
  B.geo('plain', cap, x, y + .365, z, 0, brass);
  cap.dispose();
  const pendant = new THREE.OctahedronGeometry(.067);
  B.geo('plain', pendant, x, y - .07, z, 0, brass);
  pendant.dispose();
}

const SHUTTERS = ['#5f8a4c', '#3f6a8e', '#a4473a', '#c8a048', '#4f7a6a', '#7a5a8a'].map(hex);
export {
  flowers
};
/** Iron-hooped barrel standing at local (x, z). */
export function barrel(B, x, z, rot = 0, s = 1) {
  B.geo('wood', new THREE.CylinderGeometry(0.33 * s, 0.3 * s, 0.95 * s, 12, 1), x, 0.475 * s, z, rot, hex('#c09060'), 0.5, true);
  B.geo('wood', new THREE.CircleGeometry(0.3 * s, 12).rotateX(-Math.PI / 2), x, 0.951 * s, z, rot, hex('#a07850'), 0.5);
  for (const y of [0.2, 0.75]) B.geo('iron', new THREE.CylinderGeometry(0.338 * s, 0.338 * s, 0.05, 12, 1, true), x, y * s, z, rot);
}
/** Plank crate (cube of side s) at local (x, z). */
export function crate(B, x, z, s = 0.7, rot = 0, y = 0) {
  B.push().sub(x, y, z, rot);
  B.box('wood', -s / 2, 0, -s / 2, s / 2, s, s / 2, {
    su: s,
    col: hex('#d8b080')
  });
  const e = 0.06,
    c = hex('#8a6040');
  for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ]) {
    const px = a * (s / 2 - 0.02),
      pz = b * (s / 2 - 0.02);
    B.box('wood', px - 0.05, 0, pz - 0.05, px + 0.05, s + 0.01, pz + 0.05, {
      su: 0.5,
      col: c,
      ao: false
    });
  }
  B.pop();
}
/** Round hay bale lying on its side, axis along local x. */
export function hayBale(B, x, z, rot = 0, r = 0.6, len = 1.1) {
  const g = new THREE.CylinderGeometry(r, r, len, 14, 1);
  g.rotateZ(Math.PI / 2);
  B.geo('plain', g, x, r, z, rot, hex('#d8b860'), 1, true);
  for (const o of [-0.25, 0.25]) {
    const b = new THREE.CylinderGeometry(r + 0.01, r + 0.01, 0.04, 14, 1, true);
    b.rotateZ(Math.PI / 2);
    B.geo('plain', b, x + Math.cos(rot) * o * len, r, z - Math.sin(rot) * o * len, rot, hex('#8a6a3a'));
  }
}
/** Weapon rack: a frame with practice bows and spears leaning on it. Local front = +z. */
export function weaponRack(B, x, z, rot = 0) {
  B.push().sub(x, 0, z, rot);
  B.box('wood', -1.1, 0, -0.1, -1.0, 1.6, 0.0, {
    su: 1
  });
  B.box('wood', 1.0, 0, -0.1, 1.1, 1.6, 0.0, {
    su: 1
  });
  B.box('wood', -1.15, 1.45, -0.12, 1.15, 1.55, 0.02, {
    su: 1
  });
  B.box('wood', -1.1, 0.35, -0.1, 1.1, 0.43, 0.0, {
    su: 1
  });
  for (let i = 0; i < 4; i++) { // spears
    const g = new THREE.CylinderGeometry(0.02, 0.025, 2.1, 5);
    g.rotateX(-0.18);
    B.geo('plain', g, -0.75 + i * 0.22, 1.02, 0.2, 0, hex('#7a5a3a'));
    B.geo('iron', new THREE.ConeGeometry(0.04, 0.18, 4), -0.75 + i * 0.22, 2.1, 0.0);
  }
  for (let i = 0; i < 3; i++) { // bows
    const bow = new THREE.TorusGeometry(0.62, 0.022, 5, 14, Math.PI * 0.7);
    bow.rotateZ(Math.PI * 0.65);
    bow.rotateY(Math.PI / 2);
    B.geo('plain', bow, 0.25 + i * 0.28, 0.85, 0.18, 0, hex(['#6b3d1e', '#8a5a2b', '#3d2414'][i]));
  }
  B.pop();
}
/** Wall torch: iron bracket + glowing head, on a wall facing local +z at (x, y, z). Returns the flame position. */
export function wallTorch(B, x, y, z) {
  B.box('iron', x - 0.05, y - 0.1, z, x + 0.05, y + 0.1, z + 0.08, {});
  B.box('iron', x - 0.025, y - 0.05, z, x + 0.025, y + 0.02, z + 0.3, {});
  B.geo('wood', new THREE.CylinderGeometry(0.04, 0.03, 0.5, 6), x, y + 0.15, z + 0.3, 0, hex('#6a4a2a'), 0.3);
  B.geo('glow', new THREE.ConeGeometry(0.08, 0.22, 6), x, y + 0.49, z + 0.3);
  return B.world(x, y + 0.5, z + 0.3);
}
/** Hanging banner (atlas cell 'bannerRed'|'bannerBlue') on a wall facing local +z; w x h metres, top at y. */
export function banner(B, x, y, z, cell = 'bannerRed', w = 1.4, h = 2.8) {
  const uv = atlasUV(ATLAS[cell]);
  B.quad('sign', [x - w / 2, y - h, z], [x + w / 2, y - h, z], [x + w / 2, y, z], [x - w / 2, y, z], uv);
  B.box('iron', x - w / 2 - 0.12, y, z - 0.04, x + w / 2 + 0.12, y + 0.07, z + 0.05, {});
}
/** Irregular flat patch (paving, worn earth) on the ground: a noisy-edged disc of material k at height y. */
export function patch(B, k, cx, cz, r, y, rr, su = 2, col, seg = 18) {
  const R = [];
  for (let i = 0; i < seg; i++) R.push(r * (0.75 + rr() * 0.4));
  const uv = q => [q[0] / su, -q[2] / su];
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * Math.PI * 2,
      a1 = (i + 1) / seg * Math.PI * 2,
      r0 = R[i],
      r1 = R[(i + 1) % seg];
    const p0 = [cx, y, cz],
      p1 = [cx + Math.cos(a1) * r1, y, cz + Math.sin(a1) * r1],
      p2 = [cx + Math.cos(a0) * r0, y, cz + Math.sin(a0) * r0];
    B.tri(k, p0, p1, p2, uv(p0), uv(p1), uv(p2), col);
  }
  return R;
}

/** Small rounded stones set round a paved patch, following the edge patch() drew with the same `radii`. */
export function kerb(B, cx, cz, radii, y, rr, tones) {
  const stone = new THREE.CylinderGeometry(.40, .52, 1, 7).translate(0, .5, 0),
    n = radii.length;
  const at = a => {
    const f = ((a / (Math.PI * 2)) % 1 + 1) % 1 * n,
      i = Math.floor(f),
      t = f - i,
      r0 = radii[i % n],
      r1 = radii[(i + 1) % n],
      w = Math.PI * 2 / n;
    return r0 * r1 * Math.sin(w) / (r0 * Math.sin(t * w) + r1 * Math.sin((1 - t) * w));
  }; // the straight edge between two corners
  const mean = radii.reduce((a, b) => a + b, 0) / n,
    count = Math.round(mean * Math.PI * 2 / .40);
  for (let i = 0; i < count; i++) {
    const a = (i + (rr() - .5) * .3) / count * Math.PI * 2,
      r = at(a) - .06 + (rr() - .5) * .10,
      long = .36 + rr() * .20,
      deep = .24 + rr() * .12;
    const g = stone.clone().rotateY(rr() * 6).scale(deep, .05 + rr() * .035, long),
      t = tones[Math.floor(rr() * tones.length)],
      k = .9 + rr() * .2;
    g.computeVertexNormals();
    B.geo('plain', g, cx + Math.cos(a) * r, y - .02, cz + Math.sin(a) * r, -a + (rr() - .5) * .3, t.map(v => v * k));
    g.dispose();
  }
  stone.dispose();
}

/** Stone curtain wall segment from (x0,z0) to (x1,z1) (world/local coords of the current frame) with crenels. */
export function curtainWall(B, x0, z0, x1, z1, ht = 6, th = 1.2, col) {
  const len = Math.hypot(x1 - x0, z1 - z0),
    rot = Math.atan2(-(z1 - z0), x1 - x0);
  B.push().sub((x0 + x1) / 2, 0, (z0 + z1) / 2, rot);
  B.box('stone', -len / 2, 0, -th / 2, len / 2, ht, th / 2, {
    courses: true,
    su: 2,
    col
  });
  for (let x = -len / 2 + 0.3; x < len / 2 - 0.6; x += 1.4) {
    B.box('stone', x, ht, th / 2 - 0.35, x + 0.8, ht + 0.7, th / 2, {
      su: 2,
      col
    });
    B.box('stone', x, ht, -th / 2, x + 0.8, ht + 0.7, -th / 2 + 0.35, {
      su: 2,
      col
    });
  }
  B.pop();
}

/** Round tower with a conical clay roof. */
export function tower(B, x, z, r = 2.2, ht = 9, roofCol = PALETTE.roofs[3], col) {
  // One tile per two metres, rounded to a whole repeat around the seam.
  function drum(radius, base, height, y, tint, open) {
    const g = new THREE.CylinderGeometry(radius, base, height, 14, open ? 4 : 1, open);
    const {
      uv,
      normal
    } = g.attributes;
    const wraps = Math.round(Math.PI * (radius + base) / 2);
    for (let i = 0; i < uv.count; i++) {
      const cap = Math.abs(normal.getY(i)) > .9;
      uv.setXY(i, uv.getX(i) * (cap ? radius : wraps), uv.getY(i) * (cap ? radius : height / 2));
    }
    B.geo('stone', g, x, y, z, 0, tint, 1, open);
    g.dispose();
  }
  drum(r, r * 1.08, ht, ht / 2, col || WHITE, true);
  drum(r + .3, r + .3, .6, ht + .3, hex('#d9d0c4'), false);
  B.geo('roof', new THREE.ConeGeometry(r + 0.7, r * 2.6, 14, 1, true), x, ht + 0.6 + r * 1.3, z, 0, roofCol, 6);
  B.geo('iron', new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), x, ht + 0.6 + r * 2.6 + 0.4, z);
}

/* ---------- trees ---------- */
export function leafyTrees(scene, trees, seed = 3, cover = []) {
  { // grass tufts, a few flowers and stones around the foot of every near tree (+ any extra cover the caller passes)
    const cr = makeRng(seed * 7 + 3),
      items = cover.slice();
    for (const t of trees)
      if (!t.far && !t.hero) {
        const s = t.s || 1;
        for (let i = 0; i < 14; i++) {
          const a = cr() * 6.283,
            d = (0.5 + cr() * 2.4) * s;
          items.push({
            x: t.x + Math.cos(a) * d,
            z: t.z + Math.sin(a) * d,
            kind: cr() < 0.2 ? 'flower' : 'tuft',
            s: 0.7 + cr() * 0.6
          });
        }
        if (cr() < 0.7) {
          const a = cr() * 6.283,
            d = (0.9 + cr()) * s;
          items.push({
            x: t.x + Math.cos(a) * d,
            z: t.z + Math.sin(a) * d,
            kind: 'rock',
            s: 0.18 + cr() * 0.2
          });
        }
      }
    groundCover(scene, items, seed);
  }
  return plantWoodland(scene, trees, seed);
}

/* ---------- sky, clouds, hills ---------- */
const SUN_DIR = {
  x: -32,
  y: 55,
  z: 26
}; // ~ the afternoonLight offsets used by the town (scenery.js) and the arena
/** Sky dome (vertex colours). Stylised pass: a warm sun halo + golden haze along the horizon on the sun side, and a
 *  slightly deeper zenith. sun = direction towards the sun (default: the afternoon rig's offset used by town + arena). */
export function skyDome(scene, R = 320, top = '#3f7fc4', horizon = '#dfe6df', low = '#a6b98f', sun = SUN_DIR) {
  const g = new THREE.SphereGeometry(R, 48, 24),
    pos = g.attributes.position,
    cols = [];
  const T = new THREE.Color(top).multiplyScalar(0.92),
    H = new THREE.Color(horizon),
    L = new THREE.Color(low),
    GLOW = new THREE.Color('#ffe2a8'),
    HAZE = new THREE.Color('#f6dcb8');
  const s = new THREE.Vector3(sun.x, sun.y, sun.z).normalize(),
    v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / R;
    const c = y > 0 ? H.clone().lerp(T, Math.pow(y, 0.34)) : H.clone().lerp(L, Math.min(1, -y * 6));
    if (y > -0.05) {
      const d = Math.max(0, v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize().dot(s));
      c.lerp(HAZE, Math.pow(Math.max(0, 1 - Math.abs(y) * 4), 2) * (0.15 + 0.4 * d * d)); // warm horizon on the sun side
      c.lerp(GLOW, Math.pow(d, 10) * 0.7); // halo round the sun
    }
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const sky = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false
  });
  const coverage = new THREE.TextureLoader().load(new URL('../../assets/tex/oldcity/sky.jpg', import.meta.url).href);
  coverage.wrapS = coverage.wrapT = THREE.RepeatWrapping;
  sky.onBeforeCompile = shader => {
    shader.uniforms.coverage = {
      value: coverage
    };
    shader.vertexShader = 'varying vec2 dome;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndome=uv;');
    shader.fragmentShader = 'varying vec2 dome;uniform sampler2D coverage;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float h=max(0.,(dome.y-.5)*2.);
      vec3 clouds=texture2D(coverage,vec2(dome.x*4.,sqrt(h+.008)*1.72)).rgb;
      float envelope=smoothstep(.01,.14,h)*(1.-smoothstep(.55,.91,h));
      vec3 skyLight=mix(vec3(.37,.48,.64),vec3(1.26,1.21,1.09),clouds.g);
      float white=smoothstep(.16,.91,clouds.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,skyLight,envelope*(.8*white+.16*clouds.b));
    `);
  };
  const m = new THREE.Mesh(g, STYLIZED ? stylizedSky(SKY_SUN) : sky);
  m.name = 'sky';
  // stylised: last of the solid things, so hidden sky costs nothing
  m.renderOrder = STYLIZED ? 900 : -10;
  m.frustumCulled = false;
  scene.add(m);
  return m;
}
export function hills(scene, cx, cz, seed = 13, R0 = 170, R1 = 240) {
  const rr = makeRng(seed),
    g = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    n = 18;
  const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    flatShading: true
  }), n);
  const m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    v = new THREE.Vector3(),
    sc = new THREE.Vector3(),
    col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rr() * 0.3,
      d = R0 + rr() * (R1 - R0),
      w = 40 + rr() * 50;
    sc.set(w * 1.3, 6 + rr() * 12, w * (0.7 + rr() * 0.4));
    q.setFromAxisAngle(v.set(0, 1, 0), rr() * 6);
    m.compose(v.set(cx + Math.cos(a) * d, -2, cz + Math.sin(a) * d), q, sc);
    im.setMatrixAt(i, m);
    im.setColorAt(i, col.setHSL(0.24 + rr() * 0.06, 0.35, 0.36 + rr() * 0.08));
  }
  scene.add(im);
  return im;
}

/** Warm afternoon light rig: hemisphere (cool sky / warm earth bounce) + one warm shadow-casting sun. */
export function afternoonLight(scene, target, offset, half, mapSize) {
  // stylised: cooler, bluer sky fill (shadows read cool) against a warmer sun (lit faces read warm)
  const hemi = new THREE.HemisphereLight(0xc5d8f1, 0xc8aa8b, 1.62);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6c7, 3.32);
  sun.position.set(target.x + offset.x, offset.y, target.z + offset.z);
  sun.target.position.set(target.x, 0, target.z);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mapSize, mapSize);
  Object.assign(sun.shadow.camera, {
    left: -half,
    right: half,
    top: half,
    bottom: -half,
    near: 5,
    far: 200
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  // fog takes the sky's horizon haze colour so distant hills melt into the sky
  if (scene.fog) scene.fog.color.set(0xdde3d8);
  return {
    hemi,
    sun
  };
}