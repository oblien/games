import * as T from 'three';
import { modelRoot } from './parts.js';
import { shingles } from './parts.js';

import { driveable, height, roadDistance, roadWidth } from './map.js';

const pi = Math.PI;
const wood = 0x62352a,
  honey = 0xb46a3d,
  cream = 0xffe6ad,
  gold = 0xefab37;
const coal = 0x30313e,
  teal = 0x177678,
  brick = 0xc13e2d,
  light = 0xffdb89;
const roofTrim = [0x932a26, 0x174455];

// The whole hamlet shares a small set of moulds. Build details in each
// cottage's local coordinates, then submit them in one batch per mould.
export class BayCraft {
  basis = new T.Matrix4();
  stamp = new T.Object3D();
  buckets = new Map();
  at(x, y, z, yaw, scale, build) {
    const saved = this.basis;
    this.basis = saved.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z));
    this.basis.scale(new T.Vector3(scale, scale, scale));
    build();
    this.basis = saved;
  }
  put(form, tint, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    this.stamp.position.set(x, y, z);
    this.stamp.scale.set(w, h, d);
    this.stamp.rotation.set(rx, ry, rz, 'YXZ');
    this.push(form, tint);
  }
  span(a, b, r, tint, tree = false) {
    const target = new T.Vector3(...b).sub(new T.Vector3(...a));
    this.stamp.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    this.stamp.scale.set(r, target.length(), r);
    this.stamp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), target.normalize());
    this.push(tree ? 'bough' : 'box', tint);
  }
  push(form, tint) {
    this.stamp.updateMatrix();
    if (!this.buckets.has(form)) this.buckets.set(form, []);
    this.buckets
      .get(form)
      .push({ matrix: new T.Matrix4().multiplyMatrices(this.basis, this.stamp.matrix), tint });
  }
  finish(parent, quality) {
    const matte = new T.MeshLambertMaterial();
    const shine = new T.MeshBasicMaterial({ toneMapped: false });
    const gradient = new T.MeshLambertMaterial({ vertexColors: true });
    const sides = 10 + quality * 3;
    for (const [form, rows] of this.buckets) {
      let g,
        m = matte;
      switch (form) {
        case 'orb':
        case 'globe':
          g = new T.SphereGeometry(1, quality ? 9 : 7, quality ? 6 : 4);
          if (form === 'globe') m = shine;
          break;
        case 'disc':
          g = new T.CylinderGeometry(1, 1, 1, sides);
          break;
        case 'cone':
          g = new T.ConeGeometry(1, 1, sides);
          break;
        case 'taper':
          g = new T.CylinderGeometry(0.76, 1, 1, sides);
          break;
        // Ends are buried in the earth, in the fork or in a crown.
        case 'bough':
          g = new T.CylinderGeometry(0.6, 1, 1, quality ? 7 : 5, 1, true);
          break;
        case 'gable': {
          const face = new T.Shape();
          face.moveTo(-0.5, 0);
          face.lineTo(0.5, 0);
          face.lineTo(0, 1);
          face.closePath();
          g = new T.ExtrudeGeometry(face, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
          break;
        }
        case 'tile':
        case 'slate':
          // Reuse the journey's hand-painted staggered shingle maps.
          g = new T.BoxGeometry(1, 1, 1);
          m = shingles(form === 'slate');
          m.side = T.FrontSide;
          break;
        case 'pane':
          g = new T.BoxGeometry(1, 1, 1);
          m = shine;
          break;
        case 'crown': {
          g = new T.IcosahedronGeometry(1, quality === 0 ? 0 : 1);
          const p = g.getAttribute('position'),
            tones = [];
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i),
              y = p.getY(i),
              z = p.getZ(i);
            const f = 1 + 0.09 * Math.sin(x * 5 + z * 2) * Math.cos(6 * y - z * 3);
            p.setXYZ(i, x * f, y * f, z * f);
            // A rounded silhouette even when Lite uses twenty facets.
            if (!quality) {
              const normal = g.getAttribute('normal');
              normal.setXYZ(
                i,
                0.81 * x + 0.19 * normal.getX(i),
                0.81 * y + 0.19 * normal.getY(i),
                0.81 * z + 0.19 * normal.getZ(i),
              );
            }
            const t = 0.79 + 0.35 * y;
            tones.push(t * (1 + 0.14 * y), t, t * (1 - 0.09 * y));
          }
          g.setAttribute('color', new T.Float32BufferAttribute(tones, 3));
          m = gradient;
          break;
        }
        case 'bud':
          g = new T.OctahedronGeometry(1);
          break;
        case 'blade': {
          g = new T.BufferGeometry();
          g.setAttribute(
            'position',
            new T.Float32BufferAttribute(
              [-0.5, 0, 0, 0.5, 0, 0, 0.22, 0.59, 0.19, 0, 1, 0.6, -0.24, 0.52, 0.12],
              3,
            ),
          );
          g.setIndex([0, 1, 2, 0, 2, 4, 4, 2, 3]);
          g.computeVertexNormals();
          m = new T.MeshLambertMaterial({ side: T.DoubleSide });
          break;
        }
        case 'shade': {
          g = new T.CircleGeometry(1, 10).rotateX(-pi / 2);
          const tones = [1, 1, 1, 1];
          for (let i = 1; i < g.getAttribute('position').count; i++) tones.push(1, 1, 1, 0);
          g.setAttribute('color', new T.Float32BufferAttribute(tones, 4));
          m = new T.MeshBasicMaterial({
            transparent: true,
            color: 0x190f19,
            opacity: 0.58,
            vertexColors: true,
            toneMapped: false,
            depthWrite: false,
          });
          break;
        }
        default:
          g = new T.BoxGeometry(1, 1, 1);
      }
      const mesh = new T.InstancedMesh(g, m, rows.length);
      const color = new T.Color();
      for (let i = 0; i < rows.length; i++) {
        mesh.setMatrixAt(i, rows[i].matrix);
        mesh.setColorAt(i, color.setHex(rows[i].tint));
      }
      mesh.name = parent.name + ' / ' + form;
      mesh.castShadow = !['blade', 'shade', 'globe', 'pane', 'bud'].includes(form);
      mesh.receiveShadow = form !== 'shade';
      mesh.computeBoundingSphere();
      parent.add(mesh);
    }
    this.buckets.clear();
  }
}

export function bayVillage(quality, obstacles) {
  const root = modelRoot('bay-village');
  const kit = new BayCraft();
  const put = kit.put.bind(kit);
  const box = (c, x, y, z, w, h, d, rot = 0) => put('box', c, x, y, z, w, h, d, 0, 0, rot);
  const post = (c, y, r, h) => put('disc', c, 0, y, 0, r, h, r);
  const ball = (c, x, y, z, r) => put('orb', c, x, y, z, r, r, r);
  const sky = (c, x, y, z, r) => put('globe', c, x, y, z, r, r, r);
  const safe = Math.max(5.5, roadWidth / 2 + 0.75);
  const rotors = [];
  // Try the preferred position first. A small spiral lets the handmade
  // grouping survive route revisions without covering a lane or a path.
  function site(x, z, r, name, yaw, scale, build, search = 8) {
    const radius = r * scale;
    for (let i = 0; i <= search * search * 2; i++) {
      const d = Math.sqrt(i * 0.5),
        a = i * 2.399963;
      const X = x + d * Math.cos(a),
        Z = z + d * Math.sin(a);
      if (!driveable(X, Z) || roadDistance(X, Z) < safe + radius) continue;
      if (obstacles.some((o) => Math.hypot(X - o.x, Z - o.z) < radius + o.r + 1.35)) continue;
      const y = height(X, Z);
      if (y < 0.3) continue;
      const samples = [
        height(X + radius, Z),
        height(X - radius, Z),
        height(X, Z - radius),
        height(X, Z + radius),
      ];
      if (Math.max(...samples) - Math.min(...samples) > Math.max(1.6 * scale, radius * 0.65)) continue;
      obstacles.push({ x: X, z: Z, r: radius, name });
      kit.at(X, y, Z, yaw, scale, build);
      if (r > 2) {
        const slopeX = (samples[0] - samples[1]) / (2 * radius);
        const slopeZ = (samples[2] - samples[3]) / (2 * radius);
        put(
          'shade',
          0xffffff,
          X,
          y + 0.09,
          Z,
          radius * 1.52,
          1,
          radius * 1.43,
          Math.atan(slopeZ),
          0,
          Math.atan(slopeX),
        );
      }
      if (r > 4) {
        const s = Math.sin(yaw),
          c = Math.cos(yaw);
        // Embed the short front walk and its little garden in the actual hillside.
        for (let k = 0; k < 6; k++) {
          const a = (k % 2 ? -0.14 : 0.11) * scale,
            b = (4.43 + k * 0.6) * scale;
          const xx = X + a * c + b * s,
            zz = Z + b * c - a * s;
          if (roadDistance(xx, zz) < safe || !driveable(xx, zz)) break;
          put(
            quality ? 'disc' : 'bud',
            k % 2 ? 0xbbaa8f : 0xccbf9d,
            xx,
            height(xx, zz) - 0.071,
            zz,
            0.92 * scale,
            quality ? 0.24 : 0.2,
            0.39 * scale,
            0,
            yaw + 0.11 * Math.sin(k * 7),
          );
        }
        for (let k = 0; k < 6; k++) {
          const a = (k < 3 ? -1 : 1) * (1.58 + 0.76 * (k % 3)) * scale,
            b = 3.45 * scale;
          const xx = X + a * c + b * s,
            zz = Z + b * c - a * s,
            h = height(xx, zz);
          const size = (0.78 + 0.17 * Math.sin(k * 67 + X)) * scale;
          put(
            'crown',
            k % 2 ? 0x5c852f : 0x799e33,
            xx,
            h + 0.06,
            zz,
            size,
            size * 0.84,
            size * 0.82,
            0.06,
            k,
            0.11,
          );
          for (let j = 0; j < 2; j++)
            put(
              'bud',
              j ? 0xffba39 : 0xff756b,
              xx + 0.33 * Math.sin(j * 3),
              h + size * 0.78,
              zz + 0.25 * Math.cos(j * 3),
              0.15,
              0.18,
              0.16,
            );
        }
        if (name === 'Market') {
          const xx = X + 2.42 * c + 4.6 * s,
            zz = Z + 4.6 * c - 2.42 * s;
          kit.at(xx, height(xx, zz), zz, yaw, scale, () => {
            box(wood, 0, 0.51, 0, 0.19, 1.35, 0.2);
            box(brick, 0, 1.26, 0, 0.69, 0.52, 0.62);
            put('disc', brick, 0, 1.52, 0, 0.35, 0.62, 0.35, pi / 2);
            box(coal, 0, 1.45, 0.32, 0.49, 0.11, 0.08);
            box(cream, 0, 1.21, 0.32, 0.31, 0.16, 0.07);
            box(gold, 0.37, 1.74, 0, 0.06, 0.65, 0.06);
            box(cream, 0.37, 1.99, 0.1, 0.06, 0.19, 0.25);
          });
        }
      }
      if (name === 'Clover Mill') {
        const hub = new T.Group();
        hub.name = 'Mill sails';
        hub.position.set(
          X + 2.36 * scale * Math.sin(yaw),
          y + 7.05 * scale,
          Z + 2.36 * scale * Math.cos(yaw),
        );
        hub.scale.setScalar(scale);
        hub.rotation.y = yaw;
        const blades = new BayCraft();
        for (let i = 0; i < 4; i++) {
          const a = (i * pi) / 2,
            cs = Math.cos(a),
            sn = Math.sin(a);
          const bar = (c, x, y, z, w, h, d) =>
            blades.put('box', c, x * cs - y * sn, x * sn + y * cs, z, w, h, d, 0, 0, a);
          bar(wood, 0, 2.4, 0, 0.15, 4.95, 0.18);
          bar(cream, 0.48, 3.04, -0.03, 0.86, 3.59, 0.08);
          bar(brick, 0.48, 4.72, 0.02, 0.94, 0.33, 0.13);
          bar(honey, 0.95, 3, 0.01, 0.095, 3.8, 0.12);
          for (let n = 0; n < 6; n++) bar(wood, 0.48, 1.31 + n * 0.56, 0.04, 0.96, 0.063, 0.12);
        }
        blades.put('disc', wood, 0, 0, 0.13, 0.48, 0.41, 0.48, pi / 2);
        blades.put('orb', gold, 0, 0, 0.35, 0.23, 0.23, 0.11);
        blades.finish(hub, quality);
        root.add(hub);
        rotors.push(hub);
      }
      return;
    }
  }

  function windowAt(x, y, z, shutters, flowers) {
    box(wood, x, y, z, 1.22, 1.58, 0.18);
    put('pane', light, x, y, z + 0.106, 0.98, 1.32, 0.05);
    box(honey, x, y, z + 0.15, 0.075, 1.39, 0.075);
    box(honey, x, y + 0.02, z + 0.16, 1.01, 0.08, 0.08);
    box(cream, x, y - 0.79, z + 0.12, 1.42, 0.12, 0.34);
    if (shutters)
      for (const s of [-1, 1]) {
        box(shutters, x + s * 0.81, y, z, 0.35, 1.49, 0.12);
        if (quality)
          for (const h of [-0.47, 0.47]) box(wood, x + s * 0.81, y + h, z + 0.074, 0.33, 0.1, 0.06);
      }
    if (!flowers) return;
    box(wood, x, y - 0.92, z + 0.22, 1.45, 0.32, 0.49);
    box(honey, x, y - 0.79, z + 0.25, 1.57, 0.1, 0.54);
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.27;
      put('bud', i % 2 ? 0x648622 : 0x568750, u, y - 0.65, z + 0.27, 0.25, 0.25, 0.25);
      put(
        'bud',
        [0xff7350, 0xffd451, 0xff89a4, 0xfbefe3, 0xffb03f][i + 2],
        u,
        y - 0.5 + 0.07 * (i % 2),
        z + 0.34,
        0.165,
        0.135,
        0.16,
      );
    }
  }
  function door(z, c) {
    box(wood, 0, 1.32, z, 1.65, 2.8, 0.25);
    box(c, 0, 1.28, z + 0.13, 1.34, 2.55, 0.14);
    for (const s of [-1, 1]) box(cream, s * 0.82, 1.36, z + 0.13, 0.12, 2.83, 0.21);
    box(cream, 0, 2.75, z + 0.12, 1.89, 0.16, 0.29);
    for (let i = -1; i <= 1; i++) put('pane', light, i * 0.33, 2.06, z + 0.214, 0.25, 0.49, 0.055);
    box(wood, 0, 0.81, z + 0.22, 0.95, 0.94, 0.05);
    box(c, 0, 0.82, z + 0.25, 0.82, 0.8, 0.046);
    ball(gold, 0.48, 1.25, z + 0.25, 0.1);
    for (let i = 0; i < 2; i++)
      box(i ? 0xab9280 : 0xc9ae92, 0, 0.04 - i * 0.21, z + 0.42 + i * 0.45, 2.25 + i * 0.28, 0.43, 0.69);
  }
  function lantern(x, y, z) {
    put('disc', coal, x, y + 0.37, z, 0.29, 0.12, 0.29);
    put('cone', teal, x, y + 0.55, z, 0.42, 0.33, 0.42);
    put('disc', wood, x, y - 0.34, z, 0.26, 0.12, 0.26);
    put('globe', 0xffda73, x, y, z, 0.27, 0.39, 0.27);
    ball(gold, x, y + 0.77, z, 0.08);
  }
  function clock(y, z) {
    for (const [i, c] of [wood, gold, cream].entries())
      put('disc', c, 0, y, z + i * 0.072, 1.07 - i * 0.11, 0.14, 1.07 - i * 0.11, pi / 2);
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6;
      box(wood, 0.68 * Math.sin(a), y + 0.68 * Math.cos(a), z + 0.23, 0.07, 0.17, 0.045, -a);
    }
    kit.span([0, y, z + 0.28], [-0.31, y + 0.25, z + 0.28], 0.105, coal);
    kit.span([0, y, z + 0.28], [0.29, y + 0.5, z + 0.28], 0.08, coal);
    ball(brick, 0, y, z + 0.29, 0.11);
  }
  function cottage(id, kind = 'home') {
    const blue = id % 3 === 1,
      snow = kind === 'lodge',
      shop = kind === 'shop',
      tower = kind === 'clock';
    const trim = roofTrim[Number(blue)];
    const wall = [0xffe4ae, 0xffeeda, 0xefaf76, 0xf6d192, 0xf7ead5, 0xe29b77][id % 6];
    const paint = [brick, teal, 0x356474, 0x8a352d, 0x3c7360, 0x456668][id % 6];
    const eave = 3.82 + (id % 2) * 0.62,
      rise = snow ? 3.9 : 2.75;
    box(0x937869, 0, -0.65, 0, 7.41, 2.06, 5.98);
    box(wall, 0, (eave + 0.18) / 2, 0, 7.15, eave - 0.15, 5.75);
    put('gable', wall, 0, eave - 0.03, 0, 7.15, rise + 0.07, 5.75);
    for (const x of [-3.53, 3.53])
      for (const z of [-2.84, 2.84]) box(wood, x, eave / 2, z, 0.24, eave, 0.24);
    for (const s of [-1, 1]) {
      kit.at(0, 0, 0, s === 1 ? 0 : pi, 1, () => {
        box(wood, 0, eave, 2.897, 7.33, 0.22, 0.17);
        for (const x of [-2.21, 2.21]) windowAt(x, 1.96, 2.96, paint, s === 1);
        if (s === 1) door(2.94, paint);
        else windowAt(0, 1.96, 2.96, 0, false);
        for (const x of [-1.17, 1.17]) box(honey, x, eave * 0.5, 2.922, 0.14, eave, 0.15);
        for (const x of [-1, 1])
          kit.span([x * 2.97, eave, 2.97], [x * 1.22, eave + rise * 0.53, 2.97], 0.14, wood);
        if (tower && s === 1) clock(eave + 1.1, 3);
        else {
          put('disc', wood, 0, eave + 1, 2.97, 0.72, 0.21, 0.72, pi / 2);
          put('disc', light, 0, eave + 1, 3.085, 0.57, 0.07, 0.57, pi / 2);
          box(wood, 0, eave + 1, 3.15, 0.09, 1.19, 0.07);
          box(wood, 0, eave + 1, 3.15, 1.19, 0.09, 0.07);
        }
      });
      kit.at(0, 0, 0, (s * pi) / 2, 1, () => {
        for (const x of [-1.45, 1.45]) windowAt(x, 2, 3.62, 0, false);
        box(wood, 0, eave, 3.6, 5.93, 0.19, 0.16);
      });
      const pitch = Math.atan2(rise, 3.58);
      const span = 4.2 / Math.cos(pitch),
        roofY = eave + rise * 0.413;
      box(wood, s * 2.1, roofY - 0.16, 0, span, 0.25, 6.64, -s * pitch);
      put(blue ? 'slate' : 'tile', 0xffffff, s * 2.1, roofY + 0.025, 0, span, 0.18, 6.65, 0, 0, -s * pitch);
      if (snow) box(0xe4f6ff, s * 2.1, roofY + 0.17, 0, span, 0.31, 6.77, -s * pitch);
      for (const z of [-3.35, 3.35]) box(trim, s * 2.1, roofY - 0.07, z, span, 0.37, 0.16, -s * pitch);
      box(trim, s * 4.18, eave - 0.17 * rise, 0, 0.19, 0.36, 6.77);
      if (quality)
        for (let k = -2; k <= 2; k++) box(wood, s * 3.82, eave - 0.75, k * 1.23, 0.66, 0.17, 0.15);
    }
    box(snow ? 0xf9fcff : trim, 0, eave + rise + 0.09, 0, 0.33, 0.3, 6.95);
    box(0x985140, -2.16, eave + 1.25, -1.47, 0.88, 3.4, 0.91);
    box(0x522d2d, -2.16, eave + 2.96, -1.47, 1.14, 0.28, 1.12);
    box(0xb76645, -2.16, eave + 3.13, -1.47, 1.05, 0.17, 1.05);
    if (shop) {
      for (let i = -5; i <= 5; i++) {
        const c = i % 2 ? paint : cream;
        put('box', c, i * 0.56, 3.36, 3.65, 0.565, 0.12, 1.47, 0.26);
        box(c, i * 0.56, 3.02, 4.34, 0.565, 0.39, 0.12);
      }
    } else {
      put('box', trim, 0, 3.14, 3.46, 2.23, 0.21, 1.22, 0.25);
      for (const x of [-0.96, 0.96]) kit.span([x, 2.56, 3], [x, 2.98, 3.86], 0.11, wood);
      lantern(1.16, 2.55, 3.33);
    }
    if (tower) {
      box(wall, 0, eave + 2, -0.81, 3.14, 6.7, 3.14);
      box(wood, 0, eave + 5.25, -0.81, 3.7, 0.45, 3.7);
      kit.at(0, eave + 5.4, -0.81, 0, 1, () => {
        for (const x of [-1.18, 1.18]) for (const z of [-1.18, 1.18]) box(honey, x, 1, z, 0.23, 2, 0.23);
        put('cone', teal, 0, 3.56, 0, 2.65, 3.6, 2.65);
        post(wood, 1.87, 2.5, 0.19);
        post(gold, 1, 0.58, 0.67);
        post(gold, 0.69, 0.8, 0.14);
        ball(gold, 0, 5.3, 0, 0.25);
        post(wood, 5.96, 0.055, 1.46);
        box(brick, 0.55, 6.37, 0, 1.11, 0.55, 0.09);
      });
    }
  }

  function lighthouse() {
    post(0x637681, -0.34, 3.85, 2.2);
    post(cream, 0.86, 3.54, 0.48);
    for (let i = 0; i < 5; i++) {
      const r = 3.25 * Math.pow(0.84, i);
      put('taper', i % 2 ? brick : 0xffe9bd, 0, 2.4 + i * 2.68, 0, r, 2.73, r);
      if (i) kit.at(0, 0, 0, i % 2 ? -0.7 : 0.7, 1, () => windowAt(0, 2.4 + i * 2.68, r * 0.84, 0, false));
    }
    kit.at(0, 0.94, 0, 0, 1, () => door(2.94, teal));
    post(wood, 14.53, 2.78, 0.41);
    post(cream, 14.84, 2.61, 0.26);
    for (let i = 0; i < 14; i++) {
      const a = (i * pi) / 7;
      kit.at(0, 0, 0, a, 1, () => {
        box(coal, 0, 15.46, 2.38, 0.081, 1.1, 0.081);
        box(coal, 0, 16.02, 2.38, 1.13, 0.098, 0.1);
        if (!(i % 2)) box(coal, 0, 16.59, 1.59, 0.13, 3.48, 0.13);
      });
    }
    sky(0xffed94, 0, 16.66, 0, 1.39);
    post(teal, 18.16, 2.25, 0.36);
    put('cone', brick, 0, 19.36, 0, 2.33, 2.4, 2.33);
    post(wood, 20.68, 0.083, 1.57);
    ball(gold, 0, 21.47, 0, 0.24);
  }
  function windmill() {
    put('taper', 0xffe7bd, 0, 3.5, 0, 2.81, 10.25, 2.81);
    post(wood, 8.48, 2.73, 0.26);
    put('cone', brick, 0, 10.46, 0, 3.05, 3.96, 3.05);
    ball(gold, 0, 12.49, 0, 0.23);
    door(2.65, brick);
    for (let i = 0; i < 4; i++) kit.at(0, 0, 0, (i * pi) / 2, 1, () => windowAt(0, 4.11, 2.42, 0, false));
    put('disc', wood, 0, 7.05, 2.17, 0.52, 0.67, 0.52, pi / 2);
  }

  site(-42, 28, 2.95, 'Clover Mill', 0.97, 1.18, windmill, 20);
  site(65, 74, 3.84, 'Lantern Point', -1.83, 1, lighthouse, 25);
  site(0, -73, 4.06, 'Snowdrop Lodge', 0.22, 1.2, () => cottage(4, 'lodge'), 20);
  site(91, 7, 4.06, 'Boathouse', -1.44, 0.95, () => cottage(1, 'shop'), 18);
  // The old ferry landing begins where the sand drops below the waterline.
  for (let i = 0; i < 20; i++) box(i % 3 ? honey : 0x9b5938, 99.58 + i * 0.56, 0.53, 7, 0.54, 0.2, 3.35);
  for (const z of [5.45, 8.55])
    for (const x of [100, 103.3, 106.6, 109.9]) {
      put('disc', wood, x, -0.56, z, 0.19, 3.95, 0.19);
      put('disc', cream, x, 1.3, z, 0.21, 0.23, 0.21);
    }
  for (const s of [-1, 1])
    kit.at(106 + s * 1.72, 0.05, 7 + s * 3.86, s * 0.22, s > 0 ? 0.89 : 1.04, () => {
      const paint = s > 0 ? teal : brick;
      put('orb', paint, 0, 0.2, 0, 3.2, 0.69, 1.34);
      put('orb', cream, 0, 0.55, 0, 3.18, 0.38, 1.31);
      put('orb', honey, 0, 0.72, 0, 2.77, 0.27, 1.02);
      post(wood, 3.23, 0.069, 5.25);
      box(cream, 0, 1.22, 0, 4.92, 0.1, 0.11);
      for (let i = 0; i < 2; i++)
        put('gable', i ? paint : 0xffe6b6, 0, 1.32, i * 0.06, 4.55 - i * 0.42, 4.39 - i * 0.31, 0.07);
      box(gold, 0.49, 5.65, 0, 0.92, 0.43, 0.075);
    });
  site(
    3,
    -48,
    1.32,
    'Summit Beacon',
    0,
    1,
    () => {
      post(0x867c77, 0.04, 1.31, 1.3);
      for (const s of [-1, 1]) {
        kit.span([s, 0.6, 0], [0, 6, 0], 0.26, brick);
        kit.span([0, 0.6, s], [0, 6, 0], 0.26, brick);
      }
      for (let i = 0; i < 4; i++) post(cream, 1 + i * 1.44, 1.16 - i * 0.22, 0.19);
      sky(0xffc362, 0, 6.38, 0, 0.6);
      put('cone', teal, 0, 7.22, 0, 0.97, 0.74, 0.97);
    },
    13,
  );

  const row = [
    [-13.7, 47, 1.09, 1.04, 0, 'shop'],
    [13, 42, -1.05, 0.96, 1, 'home'],
    [-13, 27, 1.01, 1.05, 2, 'clock'],
    [14.4, 21, -1.07, 1.1, 3, 'shop'],
    [15, 56, -1.29, 0.89, 4, 'home'],
    [-14, 59, 1.21, 0.84, 3, 'home'],
    [26, 35, -0.65, 0.79, 5, 'home'],
    [-26, 37, 0.62, 0.92, 1, 'home'],
    [-24, 21, 1.13, 0.73, 0, 'home'],
    [29, 16, 0.22, 0.86, 4, 'home'],
    [52, 60, -0.33, 0.87, 3, 'home'],
    [77, 19, -1.36, 0.86, 0, 'home'],
    [71, -18, -0.78, 0.98, 1, 'home'],
    [-60, 18, 0.67, 0.99, 5, 'home'],
    [-71, 34, 1.33, 0.86, 4, 'home'],
    [-53, 61, 0.96, 1.09, 2, 'shop'],
    [-47, -44, 0.35, 0.99, 4, 'lodge'],
    [40, -68, -0.58, 0.95, 0, 'lodge'],
  ];
  for (const [i, [x, z, yaw, s, id, kind]] of row.entries())
    site(
      x,
      z,
      4.12,
      kind === 'clock' ? 'Bell House' : kind === 'shop' ? 'Market' : 'Cottage',
      yaw,
      s,
      () => cottage(id, kind),
      i < 6 ? 7 : 9,
    );

  // The two festoon arches form a gateway, not a barrier to driving.
  for (const z of [38, 18]) {
    const x = 6.47;
    if (
      [-x, x].some(
        (v) =>
          roadDistance(v, z) < safe + 0.18 ||
          obstacles.some((o) => Math.hypot(o.x - v, o.z - z) < o.r + 0.71),
      )
    )
      continue;
    const y = Math.max(height(x, z), height(-x, z));
    for (const s of [-1, 1]) {
      obstacles.push({ x: s * x, z, r: 0.19, name: 'Lantern post' });
      const floor = height(s * x, z);
      box(wood, s * x, (y + floor + 6.9) / 2, z, 0.22, y - floor + 7.47, 0.22);
      box(0x84766c, s * x, floor + 0.37, z, 0.55, 1.07, 0.55);
      lantern(s * x, y + 7.18, z);
      box(honey, s * (x - 0.35), y + 4.25, z, 1.02, 0.16, 0.18);
      lantern(s * (x - 0.75), y + 3.52, z);
    }
    const node = (i) => [(i / 8 - 1) * x, y + 6.6 - 1.28 * Math.sin((i * pi) / 16), z];
    for (let i = 0; i < 16; i++) {
      const [a, b] = node(i + 0.5);
      kit.span(node(i), node(i + 1), 0.05, wood);
      put('gable', [0xde5545, 0xffda74, 0x33a696, 0xffefd1][i % 4], a, b, z, 0.64, 0.65, 0.051, 0, 0, pi);
      if (i % 2) sky(0xffdf8d, node(i)[0], node(i)[1] - 0.11, z, 0.091);
    }
  }
  kit.finish(root, quality);
  root.userData.animate = (t) => {
    for (const r of rotors) r.rotation.z = 0.31 + t * 0.51;
  };
  return root;
}
