import * as T from 'three';
import { Batch, texture, surface, node, unlit } from './geometry.js';
import { sectors, roads, ground, coast, objects, houses, random, roadDistance } from './map.js';
const palette = [0xfff0cc, 0xf6ce8b, 0xc0e2d9],
  roofs = [0xbb4023, 0x276d79, 0xd86024],
  wood = 0x774832,
  iron = 0x234556,
  cream = 0xffecc4;
function landscape(scene) {
  const rng = random(2733),
    N = 1536,
    t = surface(N);
  t.scale(N / 256, N / 256);
  t.translate(128, 128);
  t.fillStyle = '#83bb50';
  t.fillRect(-128, -128, 256, 256);
  // Paint meadow colour, inland paths, worn verges, and soft contact shadows.
  for (let i = 0; i < 1450; i++) {
    const x = rng() * 240 - 120,
      z = rng() * 240 - 120;
    t.fillStyle = ['#a2c94e45', '#c8cf563d', '#599e4344', '#6bba6347', '#c9de6c40'][i % 5];
    t.beginPath();
    t.ellipse(x, z, rng() * 8 + 2, rng() * 4 + 1, x, 0, Math.PI * 2);
    t.fill();
  }
  for (const [x, z, r, c] of [
    [72, -21, 23, '#c9b394'],
    [0, 0, 25, '#d7c299'],
    [-67, 23, 21, '#dab553'],
    [23, 65, 21, '#cbcd57'],
  ]) {
    const g = t.createRadialGradient(x, z, 3, x, z, r + 4);
    g.addColorStop(0, c);
    g.addColorStop(0.64, c + 'd0');
    g.addColorStop(1, c + '00');
    t.fillStyle = g;
    t.fillRect(x - 30, z - 30, 60, 60);
  }
  t.lineCap = 'round';
  for (const [a, b] of roads) {
    const p = sectors[a],
      q = sectors[b];
    for (const [w, c] of [
      [6.2, '#8480443a'],
      [5.6, '#d8ae6b97'],
      [4.9, '#dbad6c'],
      [4.4, '#e6be83'],
      [1.9, '#d6a86e'],
    ]) {
      t.beginPath();
      t.moveTo(p.x, p.z);
      t.lineTo(q.x, q.z);
      t.strokeStyle = c;
      t.lineWidth = w;
      t.stroke();
    }
  }
  for (const h of houses) {
    t.fillStyle = '#c2ab71';
    t.fillRect(h.x - 5, h.z - 4, 10, 8);
  }
  for (let i = 0; i < 32000; i++) {
    const x = rng() * 220 - 110,
      z = rng() * 220 - 110;
    t.fillStyle = ['#664e2129', '#faf19730', '#ffffcc31', '#2446371e'][i % 4];
    t.fillRect(x, z, rng() * 0.49 + 0.08, rng() * 0.3 + 0.08);
  }
  // Sunlight from northwest, so the shadow of each silhouette falls southeast.
  for (const { x, z, w, d, h, type } of [
    ...objects,
    ...houses.map((h) => ({ ...h, w: 8.5, d: 6.7, h: 5, type: 'house' })),
  ]) {
    const tree = type === 'pine' || type === 'oak',
      r = tree ? 2.45 : Math.max(w, d) * 0.58;
    const shade = t.createRadialGradient(x, z, 0.1, x, z, r * 1.72);
    shade.addColorStop(0, '#1a382397');
    shade.addColorStop(0.5, '#27532b52');
    shade.addColorStop(1, '#36644900');
    t.fillStyle = shade;
    t.fillRect(x - r * 2, z - r * 2, r * 4, r * 4);
    t.fillStyle = '#103a5050';
    t.beginPath();
    if (tree || type === 'bush' || type === 'boulder') {
      t.ellipse(x + h * 0.31, z + h * 0.23, r + h * 0.29, r * 0.82, 0.64, 0, Math.PI * 2);
    } else {
      const u = h * 0.65,
        v = h * 0.48;
      for (const [dx, dz] of [
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [w / 2 + u, -d / 2 + v],
        [w / 2 + u, d / 2 + v],
        [-w / 2 + u, d / 2 + v],
        [-w / 2, d / 2],
      ])
        t.lineTo(x + dx, z + dz);
    }
    t.fill();
  }
  const n = 192,
    geo = new T.PlaneGeometry(256, 256, n, n);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = ground(x, z);
    pos.setY(i, y);
    if (y < 1.38) {
      t.fillStyle = y < 0.7 ? '#f4daa3' : '#e6d283ad';
      t.beginPath();
      t.arc(x, z, 1.48, 0, 6.284);
      t.fill();
    }
  }
  geo.computeVertexNormals();
  scene.add(new T.Mesh(geo, new T.MeshLambertMaterial({ map: texture(t.canvas) })));
  const sea = new T.Mesh(new T.PlaneGeometry(1450, 1450), new T.MeshBasicMaterial({ color: 0x20aec5 }));
  sea.rotation.x = -Math.PI * 0.5;
  sea.position.y = -0.89;
  scene.add(sea);
  const b = new Batch(),
    shimmer = new Batch();
  for (let i = 0; i < 1400; i++) {
    const a = rng() * 6.283,
      r = 106 + rng() * 94,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    if (r > coast(x, z) - 2)
      shimmer.box(
        x,
        -0.86,
        z,
        0.5 + rng() * 4,
        0.025,
        0.12 + rng() * 0.21,
        [0x81eddd, 0x6acdce, 0x48bfd3][i % 3],
      );
  }
  for (let j = 0; j < 90; j++) {
    const a = j * 2.39,
      r = 170 + rng() * 108,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      w = 12 + rng() * 41,
      h = 14 + rng() * 74;
    b.cone(x, h * 0.38 - 5, z, w, w * 0.08, h, [0x437488, 0x487890, 0x4c958c][j % 3], 6, 0, a);
    if (h > 60) b.cone(x, h * 0.74 - 5, z, w * 0.38, w * 0.06, h * 0.33, 0xe7f4ff, 6, 0, a);
  }
  b.mount(scene);
  shimmer.mount(scene, unlit);
}
function sky(scene) {
  scene.background = new T.Color(0x9fe0f8);
  scene.fog = new T.FogExp2(0xa6dfea, 0.0069);
  const mesh = new T.Mesh(
    new T.SphereGeometry(425, 40, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;
  float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(34.15,59.42)))*21351.5);}
  float cloud(vec2 p){vec2 s=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(s),hash(s+vec2(1,0)),u.x),mix(hash(s+vec2(0,1)),hash(s+1.),u.x),u.y);}
  void main(){
   vec3 d=normalize(v);float h=max(.0,d.y);
   vec3 c=mix(vec3(.81,.939,.965),vec3(.068,.55,.88),smoothstep(.0,.48,h));c=mix(c,vec3(.08,.38,.76),smoothstep(.46,1.,h));
   vec2 p=d.xz/(h+.09)*2.1;
   float t=cloud(p)*.64+.24*cloud(p*2.5)+.12*cloud(p*6.);
   float sun=max(0.,dot(d,normalize(vec3(-.72,.6,-.52))));
   c=mix(c,mix(vec3(.83,.913,.962),vec3(1.,.992,.942),smoothstep(.56,.73,t)),smoothstep(.52,.595,t)*smoothstep(.0,.11,h)*.96);
   c+=vec3(.46,.29,.12)*pow(sun,9.)+vec3(.54,.56,.45)*pow(sun,380.);
   gl_FragColor=vec4(c,1.);
  }`,
    }),
  );
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const sun = new T.DirectionalLight(0xffe6bc, 2.1);
  sun.position.set(-80, 112, -64);
  scene.add(sun, new T.HemisphereLight(0xfff9f0, 0xc1cfed, 1.76));
  return mesh;
}
function cottage(b, { x, y, z, tint: c }) {
  const roof = roofs[c];
  const box = (dx, dy, dz, w, h, d, color, rx = 0) => b.box(x + dx, y + dy, z + dz, w, h, d, color, rx);
  for (const k of [-1, 1]) {
    const dz = k * 3.1;
    for (const i of [-1, 1]) {
      box(i * 2.52, 1.57, dz, 3.15, 3.62, 0.24, palette[c]);
      box(i * 2.52, 0.23, dz, 3.15, 0.42, 0.3, 0x827668);
      box(i * 1.04, 1.27, dz, 0.22, 2.55, 0.37, wood);
      box(i * 4, 1.71, dz, 0.21, 3.42, 0.37, wood);
      box(i * 2.64, 1.73, dz + 0.15 * k, 1.61, 1.42, 0.14, wood);
      box(i * 2.64, 1.73, dz + 0.24 * k, 1.44, 1.25, 0.04, 0x2d6875);
      box(i * 2.64, 1.73, dz + 0.28 * k, 1.52, 0.085, 0.06, cream);
      box(i * 2.64, 1.73, dz + 0.28 * k, 0.08, 1.33, 0.06, cream);
      box(i * 2.64, 1, dz + 0.24 * k, 1.83, 0.16, 0.46, wood);
      box(i * 4, 1.44, k * 2.73, 0.27, 1.52, 0.77, palette[c]);
    }
    box(0, 2.98, dz, 2, 0.87, 0.27, palette[c]);
    box(0, 2.57, dz, 2.35, 0.2, 0.39, wood);
    box(0, 2.94, dz + k * 0.2, 0.42, 0.25, 0.24, 0xffd054);
    box(k * 4, 0.41, 0, 0.26, 1.07, 6.1, palette[c]);
    box(k * 4, 2.82, 0, 0.26, 1.4, 6.1, palette[c]);
    box(k * 4, 1.58, 0, 0.31, 1.25, 0.77, wood);
    box(k * 4, 0.94, 0, 0.45, 0.12, 6.25, wood);
    box(0, 3.27, k * 3.2, 8.52, 0.29, 0.4, wood);
    for (let i = 0; i < 8; i++) box(k * 4.01, 3.53 + i * 0.218, 0, 0.24, 0.23, 6.42 - i * 0.8, wood);
    box(0, 4.32, k * 1.81, 9, 0.36, 4.16, roof, k * 0.48);
    for (let r = 1; r < 7; r++) box(0, 5.43 - 0.29 * r, k * 0.551 * r, 9.12, 0.115, 0.22, roof, k * 0.48);
  }
  box(0, 3.35, 0, 8.6, 0.18, 6.62, wood);
  box(0, 5.32, 0, 9.24, 0.24, 0.36, roof);
  box(2.97, 4.97, 1.04, 0.84, 2, 0.75, 0x815b4b);
  box(2.97, 5.94, 1.04, 1, 0.24, 1, 0x51474a);
}
function landmark(b, scene, rotors, o) {
  const { x, y, z, w, h, type } = o;
  const box = (dx, dy, dz, ...v) => b.box(x + dx, y + dy, z + dz, ...v);
  const ring = (dy, r, rt, n, c, s = 12) => b.cone(x, y + dy, z, r, rt, n, c, s);
  if (type === 'clock') {
    box(0, 4, 0, 4.24, 8, 4.24, 0xfcd576);
    for (let j = 0; j < 3; j++) box(0, j * 3 + 0.73, 0, 4.48, 0.29, 4.48, wood);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        dx = Math.sin(a) * 2.18,
        dz = Math.cos(a) * 2.18;
      b.cone(x + dx, y + 5.25, z + dz, 1.15, 1.15, 0.25, iron, 16, Math.PI / 2, a);
      b.cone(x + dx * 1.064, y + 5.25, z + dz, 1, 1, 0.07, cream, 16, Math.PI / 2, a);
      box(dx * 1.09, 5.57, dz * 1.09, 0.1, 0.76, 0.1, iron);
      box(
        dx * 1.09 + 0.25 * Math.cos(a),
        5.24,
        dz * 1.09 - 0.25 * Math.sin(a),
        0.6,
        0.11,
        0.11,
        iron,
        0,
        a,
      );
    }
    b.cone(x, y + 9.56, z, 3.91, 0.43, 3.7, 0xb5452b, 4, 0, Math.PI / 4);
    ring(11.9, 0.12, 0.1, 2.4, wood);
    box(0.92, 12.4, 0, 1.84, 0.89, 0.09, 0xff6a21);
  } else if (type === 'beacon') {
    for (let i = 0; i < 5; i++)
      ring(1.6 + i * 3.2, 3.56 - i * 0.35, 3.21 - i * 0.35, 3.24, i % 2 ? 0xc44029 : cream, 16);
    ring(16, 3, 3, 0.6, iron, 16);
    ring(17.6, 1.81, 1.81, 2.8, 0xffc64a);
    ring(19.8, 2.66, 0.25, 1.97, 0xce4021);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      box(Math.sin(a) * 2.07, 17.4, Math.cos(a) * 2.07, 0.2, 2.7, 0.2, iron);
    }
    for (let j = 0; j < 3; j++) box(0, 2.8 + j * 4, 3.36 - j * 0.42, 0.97, 1.65, 0.24, iron);
  } else if (type === 'mill') {
    ring(4.5, 3.28, 1.84, 9, cream);
    ring(10.47, 2.71, 0, 3.55, 0xb44126);
    for (const k of [-1, 1]) box(0, 1.26, k * 2.96, 1.74, 2.52, 0.37, wood);
    const pivot = node(scene, x, y + 7.82, z - 2.95);
    rotors.push(pivot);
    for (let j = 0; j < 4; j++) {
      const arm = node(pivot),
        blade = new Batch();
      arm.rotation.z = (j * Math.PI) / 2;
      blade.box(0, 3.35, 0, 0.26, 6.74, 0.23, wood);
      blade.box(0.61, 4.27, 0, 1.12, 4.69, 0.13, cream);
      for (let i = 0; i < 6; i++) blade.box(0.62, 2.11 + i * 0.84, 0, 1.39, 0.075, 0.22, wood);
      blade.box(0.58, 6.2, 0, 1.31, 0.27, 0.15, 0xed7040);
      blade.mount(arm);
    }
    b.ball(x, y + 7.82, z - 2.95, 1.2, 1.2, 0.89, iron);
  } else if (type === 'silo') {
    ring(h * 0.47, w * 0.5, w * 0.5, h, 0xc45435);
    ring(h + 0.53, w * 0.54, 0.5, 1.55, 0x567280);
    for (let j = 0; j < 4; j++) ring(h * 0.27 * j + 0.46, w * 0.52, w * 0.52, 0.15, cream);
  } else if (type === 'crane') {
    for (let k of [-1, 1]) for (let i of [-1, 1]) box(k * 0.92, 7, i * 0.92, 0.28, 14, 0.28, 0xff932d);
    for (let j = 0; j < 6; j++) box(0, j * 2.42 + 0.5, 0, 2.3, 0.26, 2.3, 0xffa724);
    box(-4, 14, 0, 19, 1, 2.52, 0xffac29);
    box(2, 12.4, 0, 2.8, 2.2, 2.8, iron);
    box(-10, 11, 0, 0.08, 6, 0.1, iron);
    box(-10, 8, 0, 0.5, 0.5, 0.5, iron);
  }
}
function prop(b, o) {
  const { x, y, z, w, d, h, type, k } = o;
  const box = (dx, dy, dz, ...v) => b.box(x + dx, y + dy, z + dz, ...v);
  if (type === 'pine' || type === 'oak') {
    b.cone(x, y + 0.265 * h, z, w * 0.57, w * 0.32, h * 0.79, 0x684a36, 7);
    if (type === 'pine') {
      for (let j = 0; j < 3; j++)
        b.cone(
          x,
          y + h * (0.525 + 0.15 * j),
          z,
          h * (0.243 - j * 0.04),
          h * 0.007,
          h * 0.428,
          [
            [0x146452, 0x1b855f, 0x40a45f],
            [0x185361, 0x1c7972, 0x319378],
            [0x225d50, 0x348b51, 0x74b742],
          ][k % 3][j],
          8,
          0,
          j * 0.9 + x,
        );
    } else {
      const colors = k % 3 ? [0x608930, 0x81b139, 0xb3cd3e] : [0xbc6323, 0xf69826, 0xffc139];
      for (let j = 0; j < 3; j++)
        b.rock(
          x + Math.sin(j * 3 + 1) * h * 0.124,
          y + h * (0.57 + j * 0.102),
          z,
          h * 0.53,
          h * 0.42,
          h * 0.55,
          colors[j],
          x,
          j,
        );
    }
  } else if (type === 'boulder' || type === 'bush') {
    b.rock(
      x,
      y + 0.34 * h,
      z,
      w * 1.2,
      h * 1.31,
      d * 1.19,
      type === 'bush' ? 0x618e31 : [0x738487, 0x898c8b, 0x849294][k % 3],
      0.1,
      k,
    );
  } else if (type === 'container') {
    const c = [0xc34628, 0x256e88, 0xe4a440][k];
    box(0, 1.25, 0, w, 3, d, c);
    for (let j = 0; j < 14; j++) box(-2.87 + j * 0.442, 1.41, 0, 0.185, 2.6, 2.76, c);
    for (let j of [-1, 1]) {
      box(0, j * 1.27 + 1.4, 0, w + 0.12, 0.14, 2.83, iron);
      for (let s of [-1, 1]) box(j * 3.16, 1.34, 0.74 * s, 0.12, 2.6, 0.12, 0xa7bab0);
      box(-1.6, 1.59, 1.394 * j, 1.74, 0.67, 0.06, cream);
    }
  } else if (type === 'stone') {
    const n = Math.max(2, Math.round(h / 0.64));
    for (let j = 0; j < n; j++) {
      const len = Math.max(w, d),
        m = Math.ceil(len / 2);
      for (let a = 0; a < m; a++) {
        const v = ((a - (m - 1) * 0.5) * len) / m;
        box(
          w > d ? v : 0,
          (h * (j + 0.5)) / n - 0.08,
          d >= w ? v : 0,
          w > d ? w / m - 0.025 : w,
          h / n + 0.13,
          d >= w ? d / m - 0.025 : d,
          [0x7e8d86, 0xa3a99b, 0x979987][(a + j) % 3],
        );
      }
    }
    box(0, h, 0, w + 0.12, 0.18, d + 0.12, 0x708931);
  } else if (type === 'box' || type === 'hay') {
    const hay = type === 'hay';
    for (let j = 0; j < (h > 2 ? 2 : 1); j++) {
      const u = hay ? 1.46 : 1.36,
        yy = j * u + u * 0.44;
      box(0, yy, 0, w, u + 0.12, d, hay ? 0xe5ac45 : k === 2 ? 0x487278 : 0xa56939);
      for (let a of [-1, 1]) {
        box(a * w * 0.34, yy, 0, 0.13, u + 0.16, d + 0.062, hay ? 0x905330 : iron);
        if (!hay) {
          box(0, yy + 0.544 * a, 0, w + 0.04, 0.14, d + 0.04, 0xc79356);
          box(0, yy, 0.84 * a, 0.52, 0.33, 0.041, cream);
        }
      }
    }
  }
}
function flora(scene) {
  const rng = random(783);
  for (let i = -2; i < 2; i++)
    for (let j = -2; j < 2; j++) {
      const b = new Batch();
      for (let k = 0; k < 430; k++) {
        let x = (i + rng()) * 54,
          z = (j + rng()) * 54,
          y = ground(x, z);
        if (
          y < 1.2 ||
          roadDistance(x, z) < 3 ||
          houses.some((h) => Math.abs(h.x - x) < 5 && Math.abs(h.z - z) < 4)
        )
          continue;
        if (k % 11 === 0) {
          b.rock(x, y, z, 0.72, 0.44, 0.55, 0x989d80);
          continue;
        }
        for (let f = -1; f <= 1; f++) {
          const n = rng() * 0.27 + 0.15;
          b.cone(
            x + f * 0.132,
            y + n * 0.36,
            z,
            0.088,
            0.004,
            n,
            [0x80af30, 0x5c9527, 0xb5ca43][f + 1],
            3,
            0,
            k,
            -f * 0.46,
          );
          if (k % 13 === 0)
            b.box(x + f * 0.21, y + n * 0.87, z, 0.132, 0.096, 0.137, k % 2 ? 0xffdb48 : 0xfff8cf);
        }
      }
      b.mount(scene);
    }
}
export function buildWorld(scene) {
  const dome = sky(scene);
  landscape(scene);
  const rotors = [],
    batches = new Map(),
    city = new Batch();
  for (const h of houses) cottage(city, h);
  for (const o of objects) {
    if (['clock', 'beacon', 'mill', 'crane', 'silo'].includes(o.type)) landmark(city, scene, rotors, o);
    else {
      const id = Math.floor(o.x / 36) + Math.floor(o.z / 36) * 10;
      if (!batches.has(id)) batches.set(id, new Batch());
      prop(batches.get(id), o);
    }
  }
  city.mount(scene);
  for (const b of batches.values()) b.mount(scene);
  flora(scene);
  const storm = stormWall(scene);
  return (cam, ring, t) => {
    dome.position.copy(cam.position);
    for (const r of rotors) r.rotation.z = t * 0.5;
    storm(ring, t);
  };
}
export function stormWall(scene) {
  const curtain = new T.Mesh(
    new T.CylinderGeometry(1, 1, 98, 128, 1, true),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `varying vec3 p;void main(){vec4 world=modelMatrix*vec4(position,1.);p=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
      fragmentShader: `uniform float time;varying vec3 p;void main(){
    float pulse=sin(p.x*.62+sin(p.z)+time*2.)*sin(p.z*.73+time);
    float band=fract(p.y*.19+time*.64+.07*pulse);
    float line=smoothstep(.945,1.,band)+smoothstep(.96,1.,sin(p.z*.8+p.x*.77+.5*sin(p.y+time*5.)));
    gl_FragColor=vec4(mix(vec3(.22,.38,.99),vec3(.29,.98,1.),min(line,1.)),(.37+.115*pulse+.23*line)*(1.-smoothstep(13.,83.,p.y)));}`,
    }),
  );
  curtain.renderOrder = 3;
  scene.add(curtain);
  return (ring, t) => {
    curtain.visible = !!ring;
    if (!ring) return;
    curtain.position.set(ring.x, 38, ring.z);
    curtain.scale.set(Math.max(0.1, ring.r), 1, Math.max(0.1, ring.r));
    curtain.material.uniforms.time.value = t;
  };
}
