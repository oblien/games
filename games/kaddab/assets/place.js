// The three places: the bar, the coffee house and the majlis. Everybody sits on the same chair and only turns
// the head, so a place is one picture all round, painted in Blender from exactly that point. The
// table, the lamp, the chairs and the people in front of it are real, and take their light from it.
import * as THREE from './three.js';

// How big the table is. Everybody sits around it, so a bigger one also gives everybody more room.
export const WIDE = 1.05, AWAY = WIDE - 0.6;
// My eyes. I sit up straight: from here one sees the cards on the table and not only the faces.
export const LOW_EYE = 1.4, EYE = new THREE.Vector3(0, 1.56, 0.88 + AWAY);
const LON = 105, LOW = -58, HIGH = 42, D = Math.PI / 180;
export const TOP = 0.78;
const PLACE = {
  bar: { lamp: 0xffd9ab, shade: 0x173d2c, sky: [0x2f3b5c, 0x4a2412, 0.75], sides: [0xff3a20, 0x3f9be0], glow: 1.15, wood: 0xffffff, rough: 0.42, flick: [0.514, 0.562, 0.735, 0.782] },
  ahwa: { lamp: 0xffe0b4, shade: 0xb98c3e, sky: [0x5a5340, 0x5a3416, 1.0], sides: [0xffa046, 0x46b0c8], glow: 0.95, wood: 0xffffff, rough: 0.2, flick: [0.441, 0.56, 0.735, 0.788] },
  majlis: { lamp: 0xffd6a2, shade: 0x8c4f22, sky: [0x5c4636, 0x5e2c18, 0.95], sides: [0xff8638, 0x7fd2b4], glow: 1, wood: 0xffffff, rough: 0.52, flick: [0.444, 0.557, 0.738, 0.782], seat: 'majlis_seat' },
};
const SEAT = { bar: 0x7a2418, ahwa: 0x2e5a4c, majlis: 0xffffff };

function backdrop() {
  const nx = 84, ny = 40, p = [], uv = [], index = [], R = 9;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / ny, lo = (u * 2 - 1) * LON * D, la = (LOW + (HIGH - LOW) * v) * D;
    p.push(R * Math.sin(lo) * Math.cos(la), R * Math.sin(la), -R * Math.cos(lo) * Math.cos(la));
    uv.push(u, v);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; index.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(index);
  const m = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, toneMapped: false, fog: false,
    uniforms: { map: { value: null }, dim: { value: 1 }, flick: { value: 1 }, box: { value: new THREE.Vector4() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
    // the red word of the sign is a little broken, as such signs are
    fragmentShader: 'uniform sampler2D map; uniform float dim, flick; uniform vec4 box; varying vec2 vUv; void main(){ vec3 c = texture2D( map, vUv ).rgb; float in_ = smoothstep( box.x - .012, box.x + .004, vUv.x ) * smoothstep( box.y + .012, box.y - .004, vUv.x ) * smoothstep( box.z - .02, box.z + .004, vUv.y ) * smoothstep( box.w + .02, box.w - .004, vUv.y ); gl_FragColor = linearToOutputTexel( vec4( c * dim * mix( 1., flick, in_ ), 1. ) ); }',
  });
  const s = new THREE.Mesh(g, m);
  s.position.set(EYE.x, LOW_EYE, EYE.z); // painted from here
  s.renderOrder = -10;
  s.frustumCulled = false;
  return s;
}
// thin smoke that drifts through the light
function smoke(count) {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  for (const [k, a] of [[0, 0.55], [0.5, 0.18], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c), all = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xffc58a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.userData = { a: i * 2.4, r: 0.15 + ((i * 0.37) % 1) * 0.55, s: 0.5 + ((i * 0.71) % 1) * 0.6, p: i / count };
    all.add(s);
  }
  all.tick = (t) => {
    for (const s of all.children) {
      const u = s.userData, k = (t * 0.035 + u.p) % 1, a = u.a + t * 0.07;
      s.position.set(Math.cos(a) * u.r, 1.12 + k * 0.85, Math.sin(a) * u.r);
      s.scale.setScalar(u.s * (0.6 + k * 0.7));
      s.material.rotation = a;
      s.material.opacity = 0.05 * Math.sin(k * Math.PI);
    }
  };
  return all;
}
// A round leather chair with arms. It also hides that nobody has legs.
export function chair() {
  const g = new THREE.BufferGeometry(), p = [], shade = [], uv = [], index = [], N = 46, S = [];
  // the wall of the chair, cut across: outside from the floor up, over the soft edge, and down inside
  for (const [o, h] of [[1, 0], [1.02, 0.25], [1.03, 0.6], [1.02, 0.86], [0.96, 0.97], [0.86, 1.0], [0.75, 0.96], [0.70, 0.86], [0.70, 0.6], [0.72, 0.4]]) S.push([o, h]);
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = -Math.PI * 0.5 - 0.62 + t * (Math.PI + 1.24), e = Math.min(1, Math.min(t, 1 - t) * 9), end = Math.sqrt(1 - (1 - e) ** 2), back = Math.max(0, Math.cos(a)) ** 1.5, top = 0.70 + 0.24 * back, dent = 1 - 0.012 * Math.cos(t * Math.PI * 24) ** 8;
    const mx = 0.385, mz = 0.36;
    let along = 0, last = null;
    for (const [o, h] of S) {
      const k = 0.86 + (o - 0.86) * (0.35 + 0.65 * end), r = k * (h > 0.5 && o < 0.8 ? dent : 1), y = 0.10 + (top - 0.10) * (h > 0.9 ? 0.9 + (h - 0.9) * (0.4 + 0.6 * end) : h);
      p.push(Math.sin(a) * mx * r, y, -Math.cos(a) * mz * r + 0.03);
      shade.push(o < 0.8 ? 0.25 + 0.6 * h : 0.35 + 0.65 * h);
      if (last) along += Math.hypot(mx * r - last[0], y - last[1]);
      last = [mx * r, y];
      uv.push(t * 4, along * 1.55); // woven cloth goes round the chair and over its edge
    }
  }
  const m = S.length;
  for (let i = 0; i < N; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; index.push(a, c, b, b, c, d); }
  for (const i of [0, N]) for (let j = 1; j < m - 1; j++) index.push(...(i ? [i * m, i * m + j + 1, i * m + j] : [0, j, j + 1]));
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(shade.flatMap((s) => [s, s, s])), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export class Place {
  constructor(renderer, scene, { shadow = 1024, base }) {
    Object.assign(this, { renderer, scene, base, name: null, time: 0, ready: {} });
    scene.background = new THREE.Color(0x070403);
    this.sky = backdrop();
    scene.add(this.sky);
    const lamp = (this.lamp = new THREE.SpotLight(0xffdcb2, 13, 7, 1.12, 0.6, 1.8));
    lamp.position.set(0, 1.92, 0);
    lamp.target.position.set(0, 0.7, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(shadow, shadow);
    Object.assign(lamp.shadow.camera, { near: 0.15, far: 3.4 });
    ((lamp.shadow.bias = -0.0006), (lamp.shadow.normalBias = 0.006), (lamp.shadow.radius = 5));
    this.up = new THREE.PointLight(0xffc793, 2.3, 3.4, 1.5); // the glow under the lamp: it shines into every face at the table
    this.up.position.set(0, 1.46, 0);
    this.left = new THREE.PointLight(0xff3018, 2.4, 5, 1.7);
    this.left.position.set(-1.9, 1.75, -1.7);
    this.right = new THREE.PointLight(0x4fb4d8, 2.6, 5.5, 1.7);
    this.right.position.set(2.0, 1.7, -1.5);
    this.front = new THREE.PointLight(0xffc890, 0.9, 3.2, 1.8); // a little light from my side, or the faces are too dark
    this.front.position.set(0, 1.75, 0.95 + AWAY);
    this.air = new THREE.HemisphereLight(0x33415c, 0x4a2814, 0.85);
    scene.add(lamp, lamp.target, this.up, this.left, this.right, this.front, this.air);

    this.wood = new THREE.MeshStandardMaterial({ roughness: 0.42, envMapIntensity: 0.9 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xb98a3c, metalness: 1, roughness: 0.3, envMapIntensity: 1.6 }), iron = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.5, metalness: 0.6 }),
      top = new THREE.Mesh(new THREE.CylinderGeometry(WIDE, WIDE - 0.015, 0.045, 96), this.wood), rim = new THREE.Mesh(new THREE.TorusGeometry(WIDE, 0.012, 10, 120), brass), leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.72, 20), iron), foot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.3, 0.05, 32), iron);
    const uv = top.geometry.attributes.uv, at = top.geometry.attributes.position; // boards straight across the whole top
    for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / (WIDE * 2 + 0.04) + 0.5, at.getZ(i) / (WIDE * 2 + 0.04) + 0.5);
    top.position.y = 0.7575;
    rim.position.y = 0.762;
    rim.rotation.x = Math.PI / 2;
    leg.position.y = 0.37;
    foot.position.y = 0.025;
    top.receiveShadow = top.castShadow = rim.receiveShadow = true;
    scene.add(top, rim, leg, foot);
    this.shade = new THREE.MeshStandardMaterial({ color: 0x173d2c, roughness: 0.35, side: THREE.DoubleSide, emissive: 0x3a1c08, emissiveIntensity: 0.5 });
    const cone = new THREE.Mesh(new THREE.LatheGeometry([[0.03, 0.21], [0.045, 0.17], [0.09, 0.13], [0.2, 0.03], [0.24, 0], [0.236, 0], [0.19, 0.03], [0.08, 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 48), this.shade), bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffdca0).multiplyScalar(3) })), cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 8), iron);
    // a little above my eyes, or it hangs in front of the others
    cone.position.y = 2.1;
    bulb.position.y = 2.12;
    cord.position.y = 2.9;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.86, 1.18, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4( position, 1. ); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying float h; varying vec3 n, v; void main(){ float e = pow( abs( dot( normalize( n ), normalize( v ) ) ), 2.2 ); gl_FragColor = vec4( vec3( 1., .68, .38 ) * .06 * e * h * h, 1. ); }' }));
    beam.scale.y = 1.13;
    beam.position.y = 1.45;
    this.haze = smoke(14);
    scene.add(cone, bulb, cord, beam, this.haze);
    // glasses: whisky in the bar, tea in the coffee house, a small cup of light coffee in the majlis
    const glass = new THREE.MeshStandardMaterial({ color: 0xdfe8e6, roughness: 0.05, transparent: true, opacity: 0.1, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }), turn = (l, m) => new THREE.Mesh(new THREE.LatheGeometry(l.map(([a, b]) => new THREE.Vector2(a, b)), 28), m);
    this.glasses = { bar: [], ahwa: [], majlis: [] };
    for (const [kind, shape, fill, colour] of [['bar', [[0, 0.002], [0.034, 0.002], [0.036, 0.006], [0.039, 0.088], [0.0375, 0.088], [0.0345, 0.012], [0, 0.012]], [[0, 0.013], [0.0342, 0.013], [0.0358, 0.046], [0, 0.046]], 0x5e2204], ['ahwa', [[0, 0.002], [0.023, 0.002], [0.026, 0.045], [0.031, 0.088], [0.0298, 0.088], [0.0248, 0.045], [0.0225, 0.01], [0, 0.01]], [[0, 0.011], [0.0222, 0.011], [0.0246, 0.045], [0.028, 0.072], [0, 0.072]], 0x5a1203]]) for (let i = 0; i < 4; i++) {
      const g = new THREE.Group(), drink = turn(fill, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.08, emissive: colour, emissiveIntensity: 0.05, envMapIntensity: 0.8 }));
      drink.castShadow = true;
      g.add(drink, turn(shape, glass));
      g.visible = false;
      scene.add(g);
      this.glasses[kind].push(g);
    }
    const china = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.18, envMapIntensity: 1.1, side: THREE.DoubleSide }), gold = new THREE.MeshStandardMaterial({ color: 0xc08a2e, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.4, side: THREE.DoubleSide }), red = new THREE.MeshStandardMaterial({ color: 0x9c1f1a, roughness: 0.35, side: THREE.DoubleSide }), coffee = new THREE.MeshStandardMaterial({ color: 0xa8671c, roughness: 0.08, emissive: 0x5a3208, emissiveIntensity: 0.12, envMapIntensity: 0.9 });
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group(), cup = turn([[0, 0.002], [0.017, 0.002], [0.019, 0.007], [0.0165, 0.011], [0.026, 0.028], [0.0325, 0.046], [0.0365, 0.064], [0.035, 0.064], [0.031, 0.046], [0.024, 0.029], [0, 0.016]], china);
      cup.castShadow = true;
      g.add(cup, turn([[0.0368, 0.0615], [0.0373, 0.0645], [0.0348, 0.0645]], gold), turn([[0.0305, 0.0395], [0.0342, 0.0515]], red), turn([[0.0289, 0.0348], [0.0307, 0.0385]], gold), turn([[0, 0.05], [0.0318, 0.05]], coffee));
      g.visible = false;
      scene.add(g);
      this.glasses.majlis.push(g);
    }
    this.chairs = [];
    this.leather = new THREE.MeshStandardMaterial({ color: 0x6b1f16, roughness: 0.5, vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 1 });
    const seat = chair(), spot = (() => { const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Group(), body = new THREE.Mesh(seat, this.leather), dark = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.2), new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false }));
      body.castShadow = body.receiveShadow = true;
      dark.rotation.x = -Math.PI / 2;
      dark.position.y = 0.004;
      c.add(dark, body);
      c.visible = false;
      scene.add(c);
      this.chairs.push(c);
    }
  }
  // The sharp picture of a place. Until it is here the small one stands behind the people.
  sharp(name) {
    return ((this.fine ??= {})[name] ??= Promise.all([this.load(name), new THREE.TextureLoader().loadAsync(`${this.base}${name}.webp`)]).then(([x, map]) => {
      ((map.colorSpace = THREE.SRGBColorSpace), (map.generateMipmaps = false), (map.minFilter = THREE.LinearFilter));
      this.renderer.initTexture(map);
      const small = x.map;
      x.map = map;
      if (this.name === name) this.sky.material.uniforms.map.value = map;
      small.dispose();
    }).catch((e) => { delete this.fine[name]; throw e; }));
  }
  // Loads a place. It stays in memory, so changing back and forth is quick.
  load(name) {
    return (this.ready[name] ??= (async () => {
      const cloth = PLACE[name].seat, [map, wood, raw, seat] = await Promise.all([new THREE.TextureLoader().loadAsync(`${this.base}${name}_s.webp`), new THREE.TextureLoader().loadAsync(`${this.base}${name}_table.webp`), fetch(`${this.base}${name}_light.bin`).then((r) => r.arrayBuffer()), cloth ? new THREE.TextureLoader().loadAsync(`${this.base}${cloth}.webp`) : null]);
      for (const t of [map, wood, seat]) if (t) t.colorSpace = THREE.SRGBColorSpace;
      if (seat) ((seat.wrapS = seat.wrapT = THREE.RepeatWrapping), (seat.anisotropy = 4));
      ((map.generateMipmaps = false), (map.minFilter = THREE.LinearFilter), (wood.anisotropy = 8));
      const w = 96, h = 48, b = new Uint8Array(raw), f = new Float32Array(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const a = (y * w + ((x + w / 4) % w)) * 4, o = ((h - 1 - y) * w + x) * 4, k = 2 ** (b[a + 3] - 128) / 255;
        for (let c = 0; c < 3; c++) f[o + c] = b[a + c] * k;
        f[o + 3] = 1;
      }
      const ball = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType);
      Object.assign(ball, { mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, needsUpdate: true });
      const pm = new THREE.PMREMGenerator(this.renderer), env = pm.fromEquirectangular(ball).texture;
      pm.dispose();
      ball.dispose();
      return { map, wood, env, seat };
    })().catch((e) => { delete this.ready[name]; throw e; }));
  }
  async go(name) {
    const x = await this.load(name), k = PLACE[name];
    this.name = name;
    this.sky.material.uniforms.map.value = x.map;
    this.sky.material.uniforms.box.value.set(...k.flick);
    this.scene.environment = x.env;
    this.wood.map = x.wood;
    this.wood.roughness = k.rough;
    this.wood.needsUpdate = true;
    this.lamp.color.set(k.lamp);
    this.shade.color.set(k.shade);
    this.air.color.set(k.sky[0]);
    this.air.groundColor.set(k.sky[1]);
    this.air.intensity = k.sky[2];
    this.left.color.set(k.sides[0]);
    this.right.color.set(k.sides[1]);
    this.leather.color.set(SEAT[name]);
    this.leather.roughness = x.seat ? 0.92 : 0.5;
    if (!!this.leather.map !== !!x.seat) this.leather.needsUpdate = true;
    this.leather.map = x.seat;
    for (const [n, list] of Object.entries(this.glasses)) for (const [i, g] of list.entries()) g.visible = n === name && !!this.chairs[i].visible;
  }
  // where the chairs stand: list of angles, 0 is mine
  seat(angles, far) {
    this.chairs.forEach((c, i) => {
      const a = angles[i];
      c.visible = a !== undefined && i > 0;
      for (const k in this.glasses) this.glasses[k][i].visible = a !== undefined && k === this.name;
      if (a === undefined) return;
      c.position.set(-Math.sin(a) * far, 0, Math.cos(a) * far);
      c.rotation.y = Math.PI - a;
      for (const k in this.glasses) { // the small cups stand further in, or a hand hides them
        const r = WIDE - (k === 'majlis' ? 0.23 : 0.14), b = a + (i ? (k === 'majlis' ? 0.36 : 0.17) : 0.42);
        this.glasses[k][i].position.set(-Math.sin(b) * r, TOP, Math.cos(b) * r);
      }
    });
  }
  // dark: 1 as usual, less when somebody holds a gun
  tick(dt, dark = 1) {
    this.time += dt;
    const t = this.time, u = this.sky.material.uniforms, swing = 1 + 0.012 * Math.sin(t * 9) * Math.sin(t * 2.3);
    this.dark = (this.dark ?? 1) + (dark - (this.dark ?? 1)) * (1 - Math.exp(-4 * dt));
    u.dim.value = 0.25 + 0.75 * this.dark;
    u.flick.value = (t % 7.3 < 0.5 && Math.sin(t * 61) > 0.1) || (t % 19 < 0.9 && Math.sin(t * 43) > 0.4) ? 0.35 : 1;
    this.lamp.intensity = 10 * swing;
    for (const [l, k] of [[this.left, 0.9], [this.right, 1.0], [this.front, 1.15]]) l.intensity = k * (0.2 + 0.8 * this.dark);
    this.haze.tick(t);
  }
}
