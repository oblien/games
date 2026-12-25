// Low-poly shapes built in code, with colours per vertex. aTint 1: this part takes the colour of the instance (team, hero), aSpan: how far out on a wing.
import * as THREE from 'three';

const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(), scale = new THREE.Vector3(), place = new THREE.Vector3(), color = new THREE.Color();

/** Small noise for bumps, the same every time. */
export function noise(seed = 1) {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}
export function builder() {
  const pos = [], nor = [], col = [], tint = [], span = [];
  const api = {
    /** Any three.js geometry. at, rot, size: numbers or arrays. paint: colour or (x, y, z) => colour, in the finished place. */
    add(g, { at = [0, 0, 0], rot = [0, 0, 0], size = 1, paint = '#ffffff', team = 0, wing = 0 } = {}) {
      const s = Array.isArray(size) ? size : [size, size, size], flat = g.index ? g.toNonIndexed() : g.clone();
      flat.applyMatrix4(matrix.compose(place.set(...at), turn.setFromEuler(euler.set(...rot)), scale.set(...s)));
      const p = flat.attributes.position, n = flat.attributes.normal;
      for (let i = 0; i < p.count; i++) api.vertex(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), typeof paint === 'function' ? paint(p.getX(i), p.getY(i), p.getZ(i)) : paint, team, typeof wing === 'function' ? wing(p.getX(i), p.getY(i), p.getZ(i)) : wing);
      g.dispose();
      flat.dispose();
      return api;
    },
    vertex(x, y, z, nx, ny, nz, c, team = 0, w = 0) {
      color.set(c);
      pos.push(x, y, z), nor.push(nx, ny, nz), col.push(color.r, color.g, color.b), tint.push(team), span.push(w);
    },
    /** Triangle with a flat normal. Points are [x, y, z] or [x, y, z, span]. */
    tri(a, b, c, paint, team = 0) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
      for (const [i, q] of [a, b, c].entries()) api.vertex(q[0], q[1], q[2], nx / l, ny / l, nz / l, Array.isArray(paint) ? paint[i] : paint, team, q[3] ?? 0);
      return api;
    },
    quad: (a, b, c, d, paint, team) => api.tri(a, b, c, Array.isArray(paint) ? [paint[0], paint[1], paint[2]] : paint, team).tri(a, c, d, Array.isArray(paint) ? [paint[0], paint[2], paint[3]] : paint, team),
    /** Rounded tube through points [x, y, z, radius, squash]. paint(along 0..1, around 0..1). */
    tube(path, sides, paint, team = 0) {
      const ring = (i) => {
        const [x, y, z, r, flat = 1] = path[i], a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
        const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new THREE.Vector3(0, 1, 0).cross(d);
        if (s.lengthSq() < 1e-6) s.set(0, 0, 1);
        s.normalize();
        const u = d.clone().cross(s);
        return Array.from({ length: sides }, (_, k) => {
          const h = (k / sides) * Math.PI * 2, c = Math.cos(h) * r, v = Math.sin(h) * r * flat, n = s.clone().multiplyScalar(Math.cos(h)).addScaledVector(u, Math.sin(h));
          return [x + s.x * c + u.x * v, y + s.y * c + u.y * v, z + s.z * c + u.z * v, n];
        });
      };
      let last = ring(0);
      for (let i = 1; i < path.length; i++) {
        const now = ring(i);
        for (let k = 0; k < sides; k++) {
          const m = (k + 1) % sides, c0 = paint((i - 1) / (path.length - 1), k / sides), c1 = paint(i / (path.length - 1), k / sides);
          for (const [q, c] of [[last[k], c0], [now[k], c1], [now[m], c1], [last[k], c0], [now[m], c1], [last[m], c0]]) api.vertex(q[0], q[1], q[2], q[3].x, q[3].y, q[3].z, c, team);
        }
        last = now;
      }
      return api;
    },
    done() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setAttribute('aTint', new THREE.Float32BufferAttribute(tint, 1));
      g.setAttribute('aSpan', new THREE.Float32BufferAttribute(span, 1));
      return g;
    },
  };
  return api;
}

/** Lit material for such shapes. Wings beat with uniforms.flap (radians). glow: share of the colour that shines by itself. All of them share two shader programs. */
export function paintMaterial({ glow = 0, wings = false, rough = 0.8, metal = 0 } = {}) {
  const uniforms = { flap: { value: 0 }, lift: { value: 0.55 }, glow: { value: glow } };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aTint, aSpan;\nuniform float flap, lift;')
      .replace('#include <color_vertex>', 'vColor = color;\n#ifdef USE_INSTANCING_COLOR\n  vColor.rgb = mix(vColor.rgb, vColor.rgb * instanceColor.rgb, aTint);\n#endif');
    if (wings) shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat far = abs(aSpan);\ntransformed.y += (sin(flap - far * 1.1) * lift + .12) * far * far * 1.6 * WINGS;\ntransformed.z -= sign(aSpan) * far * far * .28 * abs(sin(flap - far)) * WINGS;'.replaceAll('WINGS', wings.toFixed(2)));
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float glow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * glow;');
  };
  material.customProgramCacheKey = () => 'archery-fx' + (wings || '');
  material.userData.uniforms = uniforms;
  return material;
}

/** Pool of equal things, one draw call. */
export function createHerd(scene, geometry, material, max, { shadow = false, name = '' } = {}) {
  const mesh = new THREE.InstancedMesh(geometry, material, max), m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), c = new THREE.Color('#ffffff');
  for (let i = 0; i < max; i++) mesh.setColorAt(i, c);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = shadow;
  mesh.name = name;
  mesh.visible = false;
  mesh.count = 0;
  scene.add(mesh);
  let n = 0;
  return {
    mesh, material,
    begin: () => void (n = 0),
    /** @param {THREE.Quaternion} turn @param {number|number[]} size */
    put(x, y, z, turn, size, tint) {
      if (n >= max) return;
      typeof size === 'number' ? s.setScalar(size) : s.set(size[0], size[1], size[2]);
      mesh.setMatrixAt(n, m.compose(p.set(x, y, z), turn ?? q, s));
      mesh.setColorAt(n++, tint ? c.set(tint) : c.setRGB(1, 1, 1));
    },
    get count() { return n; },
    finish() {
      mesh.count = n;
      mesh.visible = n > 0;
      if (!n) return;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    },
    dispose() {
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}

// ---- the shapes. +x is forward, y is up -----------------------------------------------------------------------------

/** The tip is at 0, the nock at -0.95. Thicker than a real one, it has to read at 30 m. */
export function arrowShape() {
  const b = builder();
  b.add(new THREE.CylinderGeometry(0.014, 0.014, 0.82, 6, 1), { at: [-0.5, 0, 0], rot: [0, 0, Math.PI / 2], paint: '#c79a5e' });
  b.add(new THREE.ConeGeometry(0.045, 0.17, 4), { at: [-0.085, 0, 0], rot: [0, 0, -Math.PI / 2], paint: '#e6eef6' });
  b.add(new THREE.ConeGeometry(0.03, 0.05, 4), { at: [-0.18, 0, 0], rot: [0, 0, Math.PI / 2], paint: '#8c98a5' });
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5, y = Math.cos(a), z = Math.sin(a), at = (x, r) => [x, y * r, z * r];
    b.quad(at(-0.93, 0.012), at(-0.97, 0.085), at(-0.76, 0.075), at(-0.68, 0.012), '#ffffff', 1).quad(at(-0.68, 0.012), at(-0.76, 0.075), at(-0.97, 0.085), at(-0.93, 0.012), '#dddddd', 1);
  }
  return b.add(new THREE.BoxGeometry(0.03, 0.036, 0.036), { at: [-0.94, 0, 0], paint: '#ffffff', team: 1 }).done();
}
/** Wingspan 2.6 m, slate blue and cream. */
export function falconShape() {
  const b = builder(), back = '#3c5f8f', dark = '#25406a', cream = '#f3e3bf', gold = '#ffc23d';
  b.tube([[0.62, 0.05, 0, 0.02], [0.5, 0.05, 0, 0.12], [0.36, 0.05, 0, 0.145], [0.2, 0, 0, 0.17], [-0.05, -0.03, 0, 0.19], [-0.35, -0.01, 0, 0.12], [-0.55, 0.01, 0, 0.05]], 8, (t, r) => (r > 0.5 && t > 0.12 ? cream : t < 0.3 ? dark : back));
  b.add(new THREE.ConeGeometry(0.05, 0.16, 5), { at: [0.66, 0.01, 0], rot: [0, 0, -Math.PI / 2 - 0.5], paint: gold });
  for (const s of [-1, 1]) {
    b.add(new THREE.SphereGeometry(0.03, 6, 5), { at: [0.51, 0.09, s * 0.1], paint: '#ffe27a' });
    b.add(new THREE.ConeGeometry(0.03, 0.2, 4), { at: [-0.1, -0.24, s * 0.09], rot: [Math.PI, 0, 0], paint: gold });
    // Wing: inner panel, outer panel, five feather fingers
    const w = (x, z, y = 0) => [x, 0.05 + y, s * z, (s * z) / 1.3], front = [w(0.2, 0.1), w(0.36, 0.55, 0.02), w(0.22, 0.95, 0.02), w(-0.12, 1.32)], rear = [w(-0.28, 0.1), w(-0.2, 0.5), w(-0.22, 0.85), w(-0.2, 1.3)];
    for (let i = 0; i < 3; i++) {
      const paint = i ? [dark, dark, back, back] : [back, dark, back, cream];
      s > 0 ? b.quad(front[i], rear[i], rear[i + 1], front[i + 1], [paint[0], cream, back, paint[1]]) : b.quad(front[i + 1], rear[i + 1], rear[i], front[i], [paint[1], back, cream, paint[0]]);
    }
    for (let i = 0; i < 6; i++) {
      const z = 0.3 + i * 0.19, a = w(-0.2, z), c = w(-0.2, z + 0.17), tip = w(-0.46 - (i % 2) * 0.05, z + 0.13);
      s > 0 ? b.tri(a, tip, c, [back, dark, back]) : b.tri(c, tip, a, [back, dark, back]);
    }
  }
  for (let i = -2; i <= 2; i++) b.quad([-0.45, 0.03, i * 0.025], [-0.98, 0.0, i * 0.1 - 0.05], [-1.02, 0.0, i * 0.1 + 0.05], [-0.45, 0.03, i * 0.025 + 0.03], [back, dark, cream, back]);
  return b.done();
}
/** About 8 m long, 10 m wide. Dark scales, an ember belly, wings you can almost look through. */
export function dragonShape() {
  const b = builder(), scale1 = '#5c1410', scale2 = '#8e2212', ember = '#ff8a2a', bone = '#f4dfb2', skin = '#c93a14', edge = '#ffb04a';
  const spine = [[4.3, 0.72, 0, 0.1], [4.0, 0.84, 0, 0.3, 0.8], [3.5, 1.0, 0, 0.42, 0.85], [3.1, 1.05, 0, 0.33], [2.4, 0.95, 0, 0.36], [1.6, 0.55, 0, 0.55], [0.7, 0.18, 0, 0.85], [-0.3, 0.05, 0, 0.92], [-1.2, 0.12, 0, 0.7], [-2.1, 0.3, 0, 0.42], [-3.0, 0.36, 0, 0.26], [-3.9, 0.2, 0.15, 0.15], [-4.7, 0.0, 0.35, 0.06]];
  b.tube(spine, 9, (t, r) => (r > 0.6 && r < 0.9 ? ember : Math.floor(t * 26) % 2 ? scale1 : scale2));
  // Lower jaw, wide open
  b.tube([[3.35, 0.72, 0, 0.26, 0.5], [3.8, 0.44, 0, 0.2, 0.5], [4.2, 0.26, 0, 0.06, 0.6]], 7, (t, r) => (r > 0.5 ? ember : scale1));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(0.045, 0.2, 4), { at: [3.65 + i * 0.17, 0.72 - i * 0.02, s * (0.24 - i * 0.04)], rot: [Math.PI, 0, 0], paint: bone }).add(new THREE.ConeGeometry(0.04, 0.16, 4), { at: [3.6 + i * 0.16, 0.62 - i * 0.09, s * (0.18 - i * 0.03)], paint: bone });
    b.add(new THREE.SphereGeometry(0.1, 8, 6), { at: [3.7, 1.16, s * 0.27], paint: '#fff2a0' });
    b.tube([[3.35, 1.3, s * 0.22, 0.11], [2.95, 1.62, s * 0.38, 0.085], [2.5, 1.74, s * 0.5, 0.05], [2.15, 1.7, s * 0.52, 0.01]], 6, () => bone);
    b.tube([[3.1, 0.95, s * 0.32, 0.07], [2.75, 1.0, s * 0.62, 0.05], [2.45, 0.96, s * 0.78, 0.01]], 5, () => bone);
    // Legs with claws, stretched forward for the landing
    for (const [x, reach] of [[0.9, 0.9], [-0.9, 0.55]]) {
      b.tube([[x, -0.35, s * 0.55, 0.3], [x + reach * 0.5, -0.95, s * 0.8, 0.2], [x + reach, -1.4, s * 0.78, 0.13]], 6, () => scale2);
      for (const c of [-0.16, 0, 0.16]) b.add(new THREE.ConeGeometry(0.06, 0.34, 4), { at: [x + reach + 0.16, -1.5, s * 0.78 + c], rot: [0, 0, -2.2], paint: bone });
    }
    // Wings: arm, four fingers, skin between them
    const w = (x, y, z) => [x, y, s * z, (s * z) / 5.2], hip = w(-0.9, 0.55, 0.6), joint = w(1.35, 1.0, 2.1), tips = [w(1.2, 0.9, 5.2), w(-0.35, 0.72, 4.9), w(-1.7, 0.6, 4.0), w(-2.2, 0.5, 2.5)], shoulder = w(0.75, 0.75, 0.6);
    const skinned = (p, q, r) => (s > 0 ? b.tri(p, q, r, [scale2, skin, edge]).tri(r, q, p, [skin, scale2, scale1]) : b.tri(r, q, p, [edge, skin, scale2]).tri(p, q, r, [scale1, scale2, skin]));
    const mid = (p, q, dip) => [(p[0] + q[0]) / 2 + dip, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, (p[3] + q[3]) / 2];
    for (let i = 0; i < 3; i++) {
      const m = mid(tips[i], tips[i + 1], 0.42);
      skinned(joint, tips[i], m), skinned(joint, m, tips[i + 1]);
    }
    skinned(joint, tips[3], hip), skinned(shoulder, joint, hip);
    const bar = (p, q, r) => {
      const u = 0.5 * r;
      b.quad([p[0], p[1] + u, p[2], p[3]], [q[0], q[1] + u * 0.3, q[2], q[3]], [q[0], q[1] - u * 0.3, q[2], q[3]], [p[0], p[1] - u, p[2], p[3]], bone).quad([p[0], p[1] - u, p[2], p[3]], [q[0], q[1] - u * 0.3, q[2], q[3]], [q[0], q[1] + u * 0.3, q[2], q[3]], [p[0], p[1] + u, p[2], p[3]], scale1).quad([p[0] + u, p[1] + 0.02, p[2], p[3]], [q[0] + u * 0.3, q[1] + 0.02, q[2], q[3]], [q[0] - u * 0.3, q[1] + 0.02, q[2], q[3]], [p[0] - u, p[1] + 0.02, p[2], p[3]], scale1);
    };
    bar(shoulder, joint, 0.42);
    for (const t of tips) bar(joint, t, 0.24);
  }
  for (let i = 0; i < 12; i++) {
    const x = 2.7 - i * 0.55, y = i < 3 ? 1.32 - i * 0.12 : i < 7 ? 0.98 : 0.75 - (i - 7) * 0.1, h = 0.52 - Math.abs(i - 5) * 0.05;
    b.add(new THREE.ConeGeometry(0.13, h, 4), { at: [x, y, 0], rot: [0, 0, 0.55], size: [1, 1, 0.35], paint: i % 2 ? edge : bone });
  }
  b.tri([-4.6, 0.02, 0.3], [-5.3, 0.05, -0.15], [-5.5, 0.0, 0.42], edge).tri([-5.5, 0.0, 0.42], [-5.3, 0.05, -0.15], [-4.6, 0.02, 0.3], edge).tri([-4.6, 0.02, 0.36], [-5.5, 0.0, 0.42], [-5.2, 0.04, 0.92], skin).tri([-5.2, 0.04, 0.92], [-5.5, 0.0, 0.42], [-4.6, 0.02, 0.36], skin);
  return b.done();
}
/** Radius 1. Lumpy, with twigs, leaves and pebbles it picked up. */
export function snowballShape() {
  const b = builder(), rnd = noise(5), g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.045 * Math.sin(x * 5.1 + y * 3.3) + 0.04 * Math.sin(z * 6.7 - x * 2.9) + 0.03 * Math.sin(y * 9.1 + z * 4.4);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  b.add(g, { paint: (x, y, z) => { const k = Math.sin(x * 7 + z * 5) * Math.sin(y * 6 - x * 4); return k > 0.45 ? '#cfe3f5' : k < -0.5 ? '#e3f0fb' : '#ffffff'; } });
  for (let i = 0; i < 16; i++) {
    const h = rnd() * Math.PI * 2, y = rnd() * 2 - 1, r = Math.sqrt(1 - y * y), at = [Math.cos(h) * r, y, Math.sin(h) * r];
    if (i % 3 === 0) b.add(new THREE.CylinderGeometry(0.018, 0.03, 0.42, 4), { at: at.map((v) => v * 1.12), rot: [rnd() * 3, rnd() * 3, rnd() * 3], paint: '#6b4423' });
    else if (i % 3 === 1) b.add(new THREE.DodecahedronGeometry(0.075), { at: at.map((v) => v * 1.0), paint: '#8a8f99' });
    else b.add(new THREE.ConeGeometry(0.09, 0.2, 4), { at: at.map((v) => v * 1.04), rot: [rnd() * 3, rnd() * 3, 0], size: [1, 1, 0.25], paint: '#6f9a3c' });
  }
  return b.done();
}
/** Nine metres of clipped hedge with roses in the colour of the team. x along, height 2.6, depth 0.8. */
export function hedgeShape(leaves = 520) {
  const b = builder(), rnd = noise(11), W = 9, H = 2.6, D = 0.8;
  for (const [x, w, h] of [[0, 9, 2.42], [-3.9, 1.1, 2.62], [3.9, 1.1, 2.62]]) b.add(new THREE.BoxGeometry(w - 0.16, h, D - (x ? 0 : 0.14), Math.ceil(w * 1.2), 4, 1), { at: [x, h / 2, 0], paint: (a, y) => (y > 2.1 ? '#2f6b2a' : y > 1 ? '#22551f' : '#163c17') });
  const tones = ['#3f8a34', '#57a83f', '#2f7430', '#74c04a', '#48963a'];
  for (let i = 0; i < leaves; i++) {
    const face = rnd(), end = Math.abs((rnd() - 0.5) * 2) > 0.76, x = (rnd() - 0.5) * (W - 0.05), top = face < 0.2, y = top ? (Math.abs(x) > 3.35 ? 2.64 : 2.45) : 0.05 + rnd() * 2.45, s = rnd() < 0.5 ? -1 : 1, z = top ? (rnd() - 0.5) * D : s * (D / 2 - (Math.abs(x) > 3.35 ? 0 : 0.05)), size = 0.13 + rnd() * 0.12;
    const n = top ? [0, 1, 0] : [0, 0.25, s], t = [Math.cos(rnd() * 6.3), rnd() - 0.3, 0.3 * (rnd() - 0.5)], q = (u, v, out) => [x + t[0] * u * size + v * size * 0.5 * (end ? 0.8 : 1), y + (top ? 0.03 : 0) + (t[1] + 0.5) * u * size - v * size * 0.35, z + n[2] * (0.05 + out * size) + (top ? u * size * 0.6 : 0)];
    const c = tones[(rnd() * 5) | 0], pts = [q(-0.6, 0, 0.1), q(0.1, 0.75, 0.6), q(1, 0, 0.35), q(0.1, -0.75, 0.6)];
    b.quad(pts[0], pts[1], pts[2], pts[3], [c, c, '#a5dd68', c]).quad(pts[3], pts[2], pts[1], pts[0], c);
  }
  for (let i = 0; i < 40; i++) {
    const x = (i / 39 - 0.5) * (W - 0.7) + (rnd() - 0.5) * 0.3, s = i % 2 ? 1 : -1, y = 0.5 + rnd() * 1.75, z = s * (D / 2 + 0.05);
    b.add(new THREE.IcosahedronGeometry(0.105, 0), { at: [x, y, z], paint: '#ffffff', team: 1 }).add(new THREE.IcosahedronGeometry(0.055, 0), { at: [x, y + 0.02, z + s * 0.085], paint: '#fff0c8', team: 0 });
  }
  return b.done();
}
/** Arch of briar with thorns, one metre wide. */
export function thornShape() {
  const b = builder(), n = 7, at = (t) => [(t - 0.5) * 1.1, Math.sin(t * Math.PI) * 0.62 - 0.05, Math.sin(t * 7) * 0.09];
  b.tube(Array.from({ length: n + 1 }, (_, i) => [...at(i / n), 0.05 * (1 - Math.abs(i / n - 0.4) * 0.6)]), 5, (t) => (t > 0.6 ? '#5f7d2a' : '#3f5a22'));
  for (let i = 1; i < 11; i++) {
    const p = at(i / 11), a = i * 2.4;
    b.add(new THREE.ConeGeometry(0.028, 0.18, 4), { at: [p[0], p[1] + Math.cos(a) * 0.07, p[2] + Math.sin(a) * 0.07], rot: [a, 0, i % 2 ? 0.4 : -0.4], paint: '#d8c98a' });
    if (i % 3 === 0) b.add(new THREE.ConeGeometry(0.09, 0.22, 4), { at: [p[0], p[1] + 0.05, p[2] + 0.09], rot: [1.2, a, 0], size: [1, 1, 0.2], paint: '#7fbf3f' });
  }
  return b.done();
}
export function crystalShape() {
  const b = builder(), paint = (x, y) => (y > 0.5 ? '#ffffff' : y > 0.2 ? '#a9e6ff' : '#4fb4e6');
  b.add(new THREE.ConeGeometry(0.13, 0.75, 5), { at: [0, 0.34, 0], paint });
  b.add(new THREE.ConeGeometry(0.09, 0.5, 5), { at: [0.13, 0.2, 0.04], rot: [0.1, 0, -0.55], paint });
  return b.add(new THREE.ConeGeometry(0.08, 0.42, 5), { at: [-0.11, 0.17, 0.07], rot: [0.35, 0, 0.5], paint }).done();
}
export function peelShape() {
  const b = builder(), skin = '#ffd21f', inner = '#fff3b8', brown = '#6b4a12';
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4, c = Math.cos(a), s = Math.sin(a), at = (r, y, w) => [c * r - s * w, y, s * r + c * w], line = [[0.02, 0.2, 0.05], [0.13, 0.17, 0.085], [0.27, 0.06, 0.08], [0.42, 0.03, 0.02]];
    for (let k = 0; k < 3; k++) {
      const [r0, y0, w0] = line[k], [r1, y1, w1] = line[k + 1];
      b.quad(at(r0, y0, -w0), at(r0, y0, w0), at(r1, y1, w1), at(r1, y1, -w1), k === 2 ? [skin, skin, brown, brown] : skin).quad(at(r1, y1 - 0.02, -w1), at(r1, y1 - 0.02, w1), at(r0, y0 - 0.02, w0), at(r0, y0 - 0.02, -w0), inner);
    }
  }
  return b.add(new THREE.CylinderGeometry(0.02, 0.035, 0.12, 5), { at: [0.01, 0.25, 0], rot: [0, 0, 0.25], paint: brown }).done();
}
export function tomatoShape() {
  const b = builder();
  b.add(new THREE.SphereGeometry(0.16, 12, 9), { size: [1, 0.86, 1], paint: (x, y) => (y > 0.08 ? '#f5502a' : '#d41f12') });
  for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.03, 0.13, 3), { at: [Math.cos(i * 1.257) * 0.06, 0.135, Math.sin(i * 1.257) * 0.06], rot: [0, -i * 1.257, -1.25], paint: '#3f8f2e' });
  return b.done();
}
/** The Golden Crown, 0.6 m wide. */
export function crownShape() {
  const b = builder(), gold = '#ffc93c', deep = '#d98f12';
  b.add(new THREE.CylinderGeometry(0.3, 0.27, 0.14, 20, 1, true), { at: [0, 0.07, 0], paint: gold }).add(new THREE.CylinderGeometry(0.27, 0.25, 0.14, 20, 1, true), { at: [0, 0.07, 0], paint: deep }).add(new THREE.TorusGeometry(0.29, 0.03, 6, 24), { at: [0, 0.015, 0], rot: [Math.PI / 2, 0, 0], paint: gold });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), h = i % 2 ? 0.16 : 0.26;
    b.add(new THREE.ConeGeometry(0.11, h, 4), { at: [c * 0.29, 0.14 + h / 2, s * 0.29], rot: [0, -a, 0], size: [0.35, 1, 1], paint: gold }).add(new THREE.SphereGeometry(0.035, 8, 6), { at: [c * 0.29, 0.15 + h, s * 0.29], paint: i % 2 ? '#fff4d0' : '#ff3f58' });
    b.add(new THREE.OctahedronGeometry(0.035), { at: [c * 0.31, 0.07, s * 0.31], paint: i % 2 ? '#4fc3ff' : '#ff3f58' });
  }
  return b.done();
}
/** Hat a falcon carries away: any hat, seen from 30 m. */
export function bundleShape() {
  return builder().add(new THREE.CylinderGeometry(0.3, 0.32, 0.05, 14), { paint: '#ffffff', team: 1 }).add(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 12), { at: [0, 0.12, 0], paint: '#ffffff', team: 1 }).add(new THREE.CylinderGeometry(0.203, 0.205, 0.05, 12), { at: [0, 0.055, 0], paint: '#2b2b33' }).done();
}
export function puffShape() {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.07 * Math.sin(x * 6 + z * 4) + 0.06 * Math.sin(y * 7 - x * 5);
    p.setXYZ(i, x * k, (y < 0 ? y * 0.7 : y) * k, z * k);
  }
  g.computeVertexNormals();
  return builder().add(g, { paint: '#ffffff', team: 1 }).done();
}
