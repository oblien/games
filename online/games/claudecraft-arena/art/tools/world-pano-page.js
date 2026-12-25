// Runs in a browser at build time (see world-pano.mjs): paints the far landscape of an arena, in full detail, as four quarter turns.
import * as THREE from 'three';
import { COMMON, LION_AIR, LION_LAND, LION_SKY, PANO, panoDegrees, SKY_UV, TUSK_AIR, TUSK_LAND, TUSK_SKY } from '../../src/world/shaders.js';

const HEAD = 'uniform vec3 uEye, uSunDir, uSunCol; uniform sampler2D tDirtN, tGravelN, tGrass, tCliff, tSnow, tFjell, tMap, tLight, tSky, tMoon, tBark;';
const SUN = { tusk: { dir: [-0.6, 0.62, -0.5], color: '#ffd9a0' }, lion: { dir: [0.8, 0.43, 0.36], color: '#ffc68c' } };
const Y = 1024, X = 2048;

const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false });
renderer.setPixelRatio(1);
renderer.setSize(X, Y, false);
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.getContext().getExtension('EXT_color_buffer_float');

async function texture(file, srgb = false, repeat = true) {
  const image = await createImageBitmap(await (await fetch('/src/' + file)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const t = new THREE.Texture(image);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = 4;
  // The sky picture jumps from its right to its left edge. Smaller copies of it would draw a line there.
  if (/sky/.test(file)) (t.generateMipmaps = false), (t.minFilter = THREE.LinearFilter);
  t.needsUpdate = true;
  return t;
}

export async function bake(id) {
  const uniforms = { uEye: { value: new THREE.Vector3(...PANO.eye) }, uSunDir: { value: new THREE.Vector3(...SUN[id].dir).normalize() }, uSunCol: { value: new THREE.Color(SUN[id].color).multiplyScalar(5) } };
  const folder = id === 'tusk' ? 'world/tex/' : 'world2/tex/';
  const wanted = id === 'tusk'
    ? { tDirtN: ['dirt_n'], tGravelN: ['gravel_n'], tGrass: ['grass_c', 1], tCliff: ['cliff_c', 1], tLight: ['land_light', 0, 0], tMap: ['leaves', 1, 0], tBark: ['bark_c', 1], tSky: ['sky', 1, 0], tMoon: ['moon', 1, 0] }
    : { tSnow: ['snow_n'], tFjell: ['fjell', 0, 0], tSky: ['sky', 1, 0] };
  await Promise.all(Object.entries(wanted).map(async ([key, [file, srgb = 0, repeat = 1]]) => (uniforms[key] = { value: await texture(folder + file + '.webp', !!srgb, !!repeat) })));
  if (id === 'lion') uniforms.uFjell = { value: new THREE.Vector4(1, 4.5, 0, 0) };
  const [info, bytes] = await Promise.all([fetch('/work/far-' + id + '.json').then((r) => r.json()), fetch('/work/far-' + id + '.bin').then((r) => r.arrayBuffer())]);
  const array = ([at, length, type]) => new globalThis[type](bytes, at, length);
  const geometry = (name) => {
    const m = info.meshes[name], g = new THREE.BufferGeometry();
    for (const [key, [attribute, size]] of Object.entries({ pos: ['position', 3], nor: ['normal', 3], uv: ['uv', 2], uv1: ['aUv1', 2], col: ['aCol', 4], extra: ['aExtra', 4] })) if (m[key]) g.setAttribute(attribute, new THREE.BufferAttribute(array(m[key]), size));
    g.setIndex(new THREE.BufferAttribute(array(m.idx), 1));
    return g;
  };
  const air = id === 'tusk' ? TUSK_AIR + TUSK_LAND : LION_AIR + LION_LAND;
  const material = (vertex, fragment, options = {}) => new THREE.ShaderMaterial({ uniforms: { ...uniforms, ...options.uniforms }, side: options.side ?? THREE.DoubleSide, vertexShader: 'varying vec3 vP, vN; varying vec2 vUv; varying vec4 vC, vE;\n' + vertex, fragmentShader: HEAD + 'varying vec3 vP, vN; varying vec2 vUv; varying vec4 vC, vE;' + COMMON + air + 'void main(){ vec3 n = normalize(vN); vec4 o = vec4(0.0, 0.0, 0.0, 1.0);\n' + fragment + '\n gl_FragColor = o; }' });
  const plain = 'void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }';
  const scene = new THREE.Scene(), add = (g, m) => scene.add(Object.assign(new THREE.Mesh(g, m), { frustumCulled: false }));
  const random = (e) => { const t = Math.sin(e * 127.1 + 3.7) * 43758.5453; return t - Math.floor(t); };
  const instanced = (name, rows) => {
    const g = new THREE.InstancedBufferGeometry(), base = geometry(name);
    for (const key in base.attributes) g.setAttribute(key, base.attributes[key]);
    g.setIndex(base.index);
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(rows.flatMap((r) => r.slice(0, 4))), 4));
    g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(new Float32Array(rows.flatMap((r) => r.slice(4, 8))), 4));
    g.instanceCount = rows.length;
    return g;
  };
  const TREE = 'attribute vec4 aPos, aRnd; vec3 turn(vec3 v){ float c = cos(aRnd.x), s = sin(aRnd.x); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }';

  if (id === 'tusk') {
    add(geometry('hills'), material('void main(){ vP = position; vN = normal; vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', 'o.rgb = hills(vP, n, texture2D(tLight, vUv).rgb);'));
    add(geometry('rocks'), material('attribute vec4 aCol, aExtra; void main(){ vP = position; vN = normal; vC = aCol; vE = aExtra; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', 'o.rgb = rocks(vP, n, vC, vE);'));
    for (const kind of ['treeA', 'treeB', 'treeC', 'treeD', 'bush']) {
      const rows = info.trees.map((t, i) => [t, i]).filter(([t]) => t[0] === kind).map(([[, x, y, z, s, yaw], i]) => [x, y, z, s, yaw, 0.88 + random(i) * 0.24, random(i + 99), random(i + 511)]);
      if (!rows.length) continue;
      if (info.meshes[kind + '_stamme']) add(instanced(kind + '_stamme', rows), material(TREE + 'void main(){ vP = turn(position) * aPos.w + aPos.xyz; vN = turn(normal); vUv = uv; vE = vec4(position.y, aRnd.y, 0.0, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }', 'o.rgb = bark(texture2D(tBark, vUv * 0.55).rgb, vP, n, vE.x, vE.y);'));
      add(instanced(kind + '_lov', rows), material('attribute vec4 aExtra; ' + TREE + 'void main(){ vP = turn(position) * aPos.w + aPos.xyz; vN = turn(normal); vUv = uv; vE = aExtra; vC = aRnd; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }', 'vec4 t = texture2D(tMap, vUv); if (t.a * 1.55 < 0.5) discard; o.rgb = leaves(t.rgb, vP, n, vE, vC.yw);'));
    }
    water(info.falls, scene, material);
  } else {
    add(geometry('hills'), material(plain, 'o.rgb = snowfield(vP);'));
    for (const kind of [0, 1]) {
      const rows = info.trees.filter((t) => t[5] === kind).map(([x, y, z, s, yaw]) => [x, y, z, s, yaw, 1, 0, 0]);
      add(instanced('gran' + kind, rows), material('attribute vec4 aCol; ' + TREE + 'void main(){ vP = turn(position) * aPos.w + aPos.xyz; vN = turn(normal); vC = aCol; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }', 'o.rgb = fir(vC.rgb, vP, n);'));
    }
    const lm = await texture(folder + 'lm_static.webp', false, false);
    for (const name of ['mur', 'pryd']) {
      const [c, orm] = await Promise.all([texture(folder + name + '_c.webp', true, false), texture(folder + name + '_orm.webp', false, false)]);
      add(geometry(name), material('attribute vec4 aCol; attribute vec2 aUv1; void main(){ vP = position; vN = normal; vUv = uv; vC = aCol; vE = vec4(aUv1, 0.0, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', `
        vec3 v = texture2D(tMap, vUv).rgb * vC.rgb * 1.39, l = texture2D(tLight, vE.xy).rgb, orm = texture2D(tGrass, vUv).rgb;
        float t = texture2D(tSnow, vP.xz / 1.7).b, s = max(ss(0.55, 0.78, n.y + (t - 0.5) * 0.5) * vC.a, 0.0) * ${name === 'mur' ? '1.0' : '0.0'};
        v = mix(v, vec3(0.74, 0.8, 0.9), s);
        vec3 light = uSunCol * max(dot(n, uSunDir), 0.0) * ss(0.02, 0.2, lum(l * l * 8.0)) + max(l * l * 8.0, mix(vec3(0.62, 0.62, 0.74), vec3(0.7, 1.08, 2.05), n.y * 0.5 + 0.5) * 0.2) * mix(1.0, orm.r, 0.75);
        o.rgb = airAt(v * light / 3.14159, vP, 4.4);`, { uniforms: { tMap: { value: c }, tGrass: { value: orm }, tLight: { value: lm } } }));
    }
    add(geometry('glow'), material('attribute vec4 aCol; void main(){ vP = position; vN = normal; vUv = uv; vC = aCol; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', 'vec2 t = vUv * 2.0 - 1.0; o.rgb = mix(vec3(1.0, 0.6, 0.2) * 2.3, vec3(1.0, 0.3, 0.05) * 1.1, ss(0.1, 1.1, length(t - vec2(0.0, 0.35)))) * vC.r;'));
  }

  // Twelve narrow pictures of 30 degrees with verticals kept straight, bent onto the panorama with four samples per pixel.
  const target = new THREE.WebGLRenderTarget(1400, 2800, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
  const camera = new THREE.PerspectiveCamera(), side = Math.tan((15.4 * Math.PI) / 180), low = Math.tan(((PANO.low - 0.4) * Math.PI) / 180) / Math.cos((15.4 * Math.PI) / 180), high = Math.tan(((PANO.high + 0.6) * Math.PI) / 180) / Math.cos((15.4 * Math.PI) / 180);
  camera.position.set(...PANO.eye);
  const screen = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bend = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, tPicture: { value: target.texture }, uMid: { value: 0 }, uFrom: { value: 0 }, uBox: { value: new THREE.Vector3(side, low, high) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: HEAD + 'varying vec2 vUv; uniform sampler2D tPicture; uniform float uMid, uFrom; uniform vec3 uBox;' + COMMON + SKY_UV + (id === 'tusk' ? TUSK_AIR + TUSK_SKY : LION_AIR + LION_SKY) + `
      vec3 look(vec2 px){
        float az = radians(uFrom + (px.x - 0.5) / ${X - 1}.0 * 90.0), row = clamp((px.y - 0.5) / ${Y - 1}.0, 0.0, 1.0);
        float el = radians(row <= ${PANO.share.toFixed(4)} ? ${PANO.low.toFixed(1)} + row / ${PANO.share.toFixed(4)} * ${(PANO.high - PANO.low).toFixed(1)} : ${PANO.high.toFixed(1)} + (row - ${PANO.share.toFixed(4)}) / ${(1 - PANO.share).toFixed(4)} * ${(90 - PANO.high).toFixed(1)});
        vec3 d = vec3(sin(az) * cos(el), sin(el), -cos(az) * cos(el)), c = skyPicture(d);
        float a = az - uMid; vec2 q = vec2(tan(a), tan(el) / cos(a));
        if (q.y > uBox.y && q.y < uBox.z) { vec4 p = texture2D(tPicture, vec2(q.x / uBox.x * 0.5 + 0.5, (q.y - uBox.y) / (uBox.z - uBox.y))); c = c * (1.0 - p.a) + p.rgb; }
        return c;
      }
      void main(){
        vec2 p = vec2(gl_FragCoord.x, gl_FragCoord.y);
        vec3 c = (look(p + vec2(-0.25, -0.25)) + look(p + vec2(0.25, -0.25)) + look(p + vec2(-0.25, 0.25)) + look(p + vec2(0.25, 0.25))) * 0.25 / 1.6;
        c = clamp(c, 0.0, 1.0);
        gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)), 1.0);
      }`,
  });
  screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bend));
  const pictures = [];
  for (let quarter = 0; quarter < 4; quarter++) {
    for (let k = 0; k < 3; k++) {
      const mid = ((quarter * 90 + k * 30 + 15) * Math.PI) / 180, near = 1;
      camera.projectionMatrix.makePerspective(-side * near, side * near, high * near, low * near, near, 3200);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.lookAt(camera.position.x + Math.sin(mid), camera.position.y, camera.position.z - Math.cos(mid));
      camera.updateMatrixWorld(true);
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      bend.uniforms.uMid.value = mid;
      bend.uniforms.uFrom.value = quarter * 90;
      renderer.autoClear = false;
      const x0 = Math.round((k * X) / 3), x1 = Math.round(((k + 1) * X) / 3);
      renderer.setScissorTest(true);
      renderer.setScissor(x0, 0, x1 - x0, Y);
      renderer.setViewport(0, 0, X, Y);
      renderer.render(screen, flat);
      renderer.setScissorTest(false);
      renderer.autoClear = true;
    }
    pictures.push(renderer.domElement.toDataURL('image/webp', 0.98));
  }
  return pictures;
}

/** Waterfalls and the rivers under them (function a1 of the captured code, without the mist). */
function water(falls, scene, material) {
  const r = [], i = [], a = [], s = [], l = [], u = [], d = [];
  let f = 0, p = 0;
  for (const t of falls) {
    const e = t.top - t.bottom, n = -t.dz, o = t.dx;
    for (let c = 0; c < (t.free ? 1 : 2); c++) {
      for (let k = 0; k <= 26; k++) {
        const q = k / 26;
        let U, D;
        if (q < 0.22) (U = -3 + (q / 0.22) * (t.front + 2.7)), (D = t.top + 0.16 - 0.22 * (q / 0.22) ** 6);
        else {
          const m = (q - 0.22) / 0.78;
          (U = t.front - 0.3 + Math.sqrt(m) * (0.9 + e * 0.055) + c * 0.28), (D = t.top - 0.06 - (e + 0.2) * (0.12 * m + 0.88 * m ** 1.6));
        }
        const w = t.w * 0.5 * (1 - 0.1 * Math.sin(Math.min(1, q / 0.3) * Math.PI) + (t.free ? 0.1 : 0.2) * q) * (c ? 0.8 : 1);
        for (let j = 0; j <= 10; j++) {
          const x = (j / 10) * 2 - 1, m = Math.sin(x * 5 + t.x + c * 2) * 0.16 * Math.min(1, q * 3) + (1 - x * x) * 0.45 * Math.min(1, q * 3), h = w * x;
          r.push(t.x + t.dx * (U + m) + n * h, D + (Math.sin(x * 2.6 + t.x) * 0.22 - x * x * 0.1) * (1 - q * 0.6), t.z + t.dz * (U + m) + o * h);
          i.push(x, q, e, t.w);
          a.push(c, t.free ? 1 : 0, (((t.x * 0.37) % 1) + 1) % 1, 0);
        }
      }
      for (let k = 0; k < 26; k++) for (let j = 0; j < 10; j++) {
        const m = f + k * 11 + j;
        s.push(m, m + 11, m + 1, m + 1, m + 11, m + 12);
      }
      f += 297;
    }
    let y = 0;
    t.stream.forEach((e, n) => {
      if (n) y += Math.hypot(e[0] - t.stream[n - 1][0], e[2] - t.stream[n - 1][2]);
      const w = Math.min(1, (t.stream.length - 1 - n) / 4);
      for (const k of [-1, 0, 1]) l.push(e[0] - e[5] * e[3] * 0.5 * k * (0.5 + 0.5 * w), e[1] + 0.12, e[2] + e[4] * e[3] * 0.5 * k * (0.5 + 0.5 * w)), u.push(k, y, 1, w);
      if (n) {
        const q = p + n * 3;
        d.push(q - 3, q, q - 2, q - 2, q, q + 1, q - 2, q + 1, q - 1, q - 1, q + 1, q + 2);
      }
    });
    p += t.stream.length * 3;
  }
  const make = (pos, sets, index) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    for (const [name, data] of Object.entries(sets)) g.setAttribute(name, new THREE.Float32BufferAttribute(data, 4));
    g.setIndex(index);
    return g;
  };
  scene.add(new THREE.Mesh(make(r, { aFall: i, aKind: a }, s), material('attribute vec4 aFall, aKind; void main(){ vP = position; vN = vec3(0.0, 1.0, 0.0); vC = aFall; vE = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', `
    float c = vC.y, l = vC.x * vC.w * 0.5, u = clamp((c - 0.22) / 0.78, 0.0, 1.0), d = pow(u, 0.62) * vC.z;
    float g = texture2D(tDirtN, vec2(l / 8.5 + vE.z + vE.x * 0.4, d / 30.0)).b, h = texture2D(tGravelN, vec2(l / 5.6 + vE.z, d / 17.0)).b, v = texture2D(tDirtN, vec2(l / 19.0 + vE.z, d / 52.0)).b;
    float y = g * 0.45 + h * 0.3 + v * 0.45 - 0.1 - ss(0.3, 0.95, abs(vC.x)) * 0.2 + sin(l * 2.3 + vE.z * 40.0) * 0.1, x = ss(0.44, 0.74, y + u * 0.13 + ss(0.1, 0.0, abs(c - 0.23)) * 0.16);
    float s = ss(1.0, 0.62, abs(vC.x) + (h - 0.5) * 0.22 + (g - 0.5) * 0.3), k = mix(ss(1.0, 0.86, c), ss(1.0, 0.35, c + (g - 0.5) * 0.6), vE.y);
    if (s * k * ss(0.0, 0.05, c) * mix(1.0, x * 1.05, vE.x) * mix(1.35, 0.95, ss(0.15, 0.7, u) * ss(0.52, 0.4, v)) < 0.5) discard;
    o.rgb = air(mix(mix(vec3(0.06, 0.34, 0.62), vec3(0.26, 0.68, 0.9), ss(0.3, 0.58, y)), vec3(0.92, 1.1, 1.16), x) * mix(0.8, 1.06, u), vP, 560.0);`)));
  scene.add(new THREE.Mesh(make(l, { aFall: u }, d), material('attribute vec4 aFall; void main(){ vP = position; vN = vec3(0.0, 1.0, 0.0); vC = aFall; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', `
    float q = texture2D(tDirtN, vec2(vC.x * 0.22, vC.y / 7.0)).b, s = texture2D(tGravelN, vec2(vC.x * 0.35 + 0.4, vC.y / 7.0 * 1.6)).b, f = pow(1.0 - max(normalize(uEye - vP).y, 0.0), 3.0);
    if (ss(1.0, 0.7, abs(vC.x) + (q - 0.5) * 0.35) * vC.w < 0.4) discard;
    o.rgb = air(mix(mix(vec3(0.045, 0.24, 0.27), vec3(0.22, 0.62, 0.72), f * 0.75 + s * 0.18), vec3(0.88, 1.02, 1.02), ss(0.58, 0.72, q * 0.6 + s * 0.4 + abs(vC.x) * 0.1)), vP, 560.0);`)));
  for (const m of scene.children.slice(-2)) m.frustumCulled = false;
}
window.bake = bake;
