// Sky, floodlights with light shafts, banners, LED band material and the Flux Crystal. Owner: arena.
import { patchMaterial } from '../../../../../shared/gfx.js';
import { ELEMENT } from '../look.js';
import { FLIGHTS } from '../../protocol.js';

/** Unlit painted material of all buildings: texture x baked light, alpha = glow. uniforms: uGlow strength of lamps, uWave colour wave through the stands. */
export function createStandMaterial(ctx) {
  const { THREE, assets } = ctx, map = assets.get('arena/trim.webp', 'texture');
  map.wrapS = THREE.RepeatWrapping; map.anisotropy = 8;
  const uniforms = { uGlow: { value: 2.1 }, uLift: { value: 1.42 }, uWave: { value: new THREE.Vector4(0, 0, 0, 9) } };
  const material = new THREE.MeshBasicMaterial({ map, vertexColors: true });
  patchMaterial(material, 'stand', {
    uniforms, vertexHead: 'varying vec3 vStand;', world: 'vStand = gfxWorld.xyz;', fragmentHead: 'uniform float uGlow, uLift; uniform vec4 uWave; varying vec3 vStand;',
    color: /* glsl */ `
      float glow = clamp((1.0 - sampledDiffuseColor.a) / 0.85, 0.0, 1.0);
      vec3 lit = sampledDiffuseColor.rgb * vColor * uLift;
      if (uWave.w < 4.0) { float a = abs(atan(vStand.x, vStand.z)) / 3.14159; float k = exp(-pow((a - uWave.w * 0.55) * 7.0, 2.0)); lit += (lit * 2.0 + 0.04) * uWave.rgb * k; }
      diffuseColor = vec4(mix(lit, sampledDiffuseColor.rgb * uGlow * max(vColor.r, 0.6), glow), 1.0);`,
  });
  return { material, uniforms };
}

/** Panorama of the city at dusk on a cylinder. turn: which part stands behind the goals, drop: metres down so the glow sits right above the stands. */
export function createSkyline(ctx, { turn = 0.16, top = 262, radius = 300, gain = 1.32, tint = '#ffffff' } = {}) {
  const { THREE, assets } = ctx, map = assets.get('arena/skyline.webp', 'texture'); map.wrapS = THREE.RepeatWrapping; map.anisotropy = 4;
  const H = (Math.PI * 2 * radius * 865) / 4096, geometry = new THREE.CylinderGeometry(radius, radius, H, 48, 1, true);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { uMap: { value: map }, uTurn: { value: turn }, uGain: { value: gain }, uTint: { value: new THREE.Color(tint) }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vAt; void main(){ vUv = uv; vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uTurn, uGain, uTime; uniform vec3 uTint; varying vec2 vUv; varying vec3 vAt;
      void main(){
        float u = atan(vAt.x, -vAt.z) / 6.28318 + 0.5 + uTurn / 6.28318; vec4 t = textureLod(uMap, vec2(u, vUv.y), 0.0);
        vec3 c = t.rgb * uGain * uTint; float warm = max(0.0, t.r - t.b);
        c += c * warm * 1.5;                                                                      // the evening glow and the lit windows
        float low = smoothstep(0.42, 0.12, vUv.y); c = mix(c, vec3(0.115, 0.07, 0.20), low * 0.6); // haze at the foot of the city
        gl_FragColor = vec4(c, t.a * smoothstep(1.0, 0.80, vUv.y));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material); mesh.position.y = top - H / 2; mesh.renderOrder = 901; mesh.frustumCulled = false; mesh.name = 'skyline'; mesh.userData.noMerge = true;
  // a warm floor of haze below the horizon, so holes in the strip never show
  return { mesh, dispose() { geometry.dispose(); material.dispose(); } };
}

/** Light shafts and glows of the floodlights: camera-facing ribbons in one draw call. from: [{x,y,z}], to: point on the pitch per ribbon. */
export function createShafts(ctx, lamps, { color = '#ffe9c4', strength = 0.085 } = {}) {
  const { THREE } = ctx, pos = [], aim = [], kind = [], idx = [];
  const ribbon = (a, b, w0, w1) => { const n = pos.length / 3; for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(a.x, a.y, a.z); aim.push(b[0], b[1], b[2]); kind.push(s, t, w0, w1); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (const l of lamps) {
    for (const [tx, tz] of [[-l.x * 0.35, l.sz * 4], [l.x * 0.75, l.sz * 14], [-l.x * 1.05, l.sz * 17]]) ribbon(l, [tx, 0, tz], 1.5, 5.2);
    const n = pos.length / 3; for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(l.x, l.y, l.z - l.sz * 0.5); aim.push(0, 0, 0); kind.push(s, t, 15, -1); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); // glow
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geometry.setAttribute('aAim', new THREE.Float32BufferAttribute(aim, 3)); geometry.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 4)); geometry.setIndex(idx);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `attribute vec3 aAim; attribute vec4 aKind; varying vec2 vS; varying float vGlow, vNear;
      void main(){
        vS = aKind.xy; vGlow = step(aKind.w, -0.5); vec4 a = viewMatrix * vec4(position, 1.0);
        if (vGlow > 0.5) { a.xy += aKind.xy * aKind.z * 0.5; vNear = 1.0; gl_Position = projectionMatrix * a; return; }
        vec4 b = viewMatrix * vec4(aAim, 1.0); vec4 p = mix(a, b, aKind.y); vec2 d = normalize(b.xy - a.xy + 1e-4); float w = mix(aKind.z, aKind.w, aKind.y);
        p.xy += vec2(-d.y, d.x) * aKind.x * w; vNear = smoothstep(2.0, 16.0, -p.z); gl_Position = projectionMatrix * p; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uStrength; varying vec2 vS; varying float vGlow, vNear;
      void main(){
        float k = pow(max(0.0, 1.0 - abs(vS.x)), 1.8) * pow(max(0.0, 1.0 - vS.y), 1.5) * smoothstep(0.0, 0.05, vS.y);
        float r = length(vS), g = pow(max(0.0, 1.0 - r), 3.2) * 1.5 + 0.35 * pow(max(0.0, 1.0 - abs(vS.y) * 14.0), 2.0) * pow(max(0.0, 1.0 - abs(vS.x)), 3.0);
        float a = mix(k * vNear, g * 5.0, vGlow) * uStrength; gl_FragColor = vec4(uColor * a, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; mesh.renderOrder = 903; mesh.name = 'shafts'; mesh.userData.noMerge = true;
  return { mesh, uniforms: material.uniforms, dispose() { geometry.dispose(); material.dispose(); } };
}

/** Poster banners with a pointed end, all in one mesh, moving a little in the wind. rows: [x, top, z, yaw, picture, width] */
export function createBanners(ctx, rows) {
  const { THREE, assets } = ctx, map = assets.get('arena/banners.webp', 'texture'); map.anisotropy = 8;
  const pos = [], uv = [], idx = [], CUTS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.89];
  for (const [x, top, z, yaw, pic, w] of rows) {
    const h = (w * 640) / 384, c = Math.cos(yaw), s = Math.sin(yaw), base = pos.length / 3;
    const put = (u, v) => { const px = (u - 0.5) * w; pos.push(x + px * c, top - v * h, z - px * s); uv.push((pic + 0.004 + u * 0.992) / 3, 1 - v); };
    CUTS.forEach((v) => { put(0, v); put(1, v); }); put(0.5, 0.995);
    for (let i = 0; i + 1 < CUTS.length; i++) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const e = base + (CUTS.length - 1) * 2; idx.push(e, e + 2, e + 1);
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geometry.setIndex(idx);
  const material = new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, color: new THREE.Color(1.22, 1.22, 1.25) }), time = { value: 0 };
  patchMaterial(material, 'banner', { uniforms: { uFlap: time }, vertexHead: 'uniform float uFlap;', world: 'float k = 1.0 - uv.y; gfxWorld.z += (sin(uFlap * 1.3 + k * 3.0 + gfxWorld.x) * 0.16 + sin(uFlap * 2.1 + uv.x * 14.0) * 0.05) * k; gfxWorld.x += sin(uFlap * 0.9 + k * 2.0) * 0.05 * k;' });
  const mesh = new THREE.Mesh(geometry, material); mesh.name = 'banners'; mesh.userData.noMerge = true; mesh.frustumCulled = false;
  return { mesh, time, dispose() { geometry.dispose(); material.dispose(); } };
}

/** LED band: texture with five lines, the shader scrolls one of them. line: 0 name, 1 goal blue, 2 goal red, 3 overcharged, 4 golden goal */
export function createLed(ctx, arrays) {
  const { THREE, assets } = ctx, map = assets.get('arena/ribbon.webp', 'texture'); map.wrapS = THREE.RepeatWrapping; map.anisotropy = 8;
  const uniforms = { uMap: { value: map }, uLine: { value: 0 }, uShift: { value: 0 }, uPower: { value: 1.35 } }, geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(arrays.position, 3)); geometry.setAttribute('uv', new THREE.BufferAttribute(arrays.uv, 2)); geometry.setIndex(new THREE.BufferAttribute(arrays.index, 1));
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uMap; uniform float uLine, uShift, uPower; varying vec2 vUv;
      void main(){ vec4 t = texture2D(uMap, vec2(vUv.x + uShift, 1.0 - (uLine + 1.0 - clamp(vUv.y, 0.02, 0.98)) / 5.0)); gl_FragColor = vec4(t.rgb * uPower, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material); mesh.name = 'led'; mesh.frustumCulled = false; mesh.userData.noMerge = true;
  return { mesh, uniforms, dispose() { geometry.dispose(); material.dispose(); } };
}

/** Digits of the crystal's score board, drawn once into a strip: 0-9, colon, dash. */
function digitStrip(THREE) {
  const c = document.createElement('canvas'), W = 64, H = 96; c.width = W * 12; c.height = H;
  const g = c.getContext('2d'), SEG = { a: [14, 10, 50, 10], b: [52, 12, 52, 46], c: [52, 50, 52, 84], d: [14, 86, 50, 86], e: [12, 50, 12, 84], f: [12, 12, 12, 46], g: [14, 48, 50, 48] }, MAP = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, H); g.lineCap = 'round';
  MAP.forEach((on, i) => { for (const [k, [x0, y0, x1, y1]] of Object.entries(SEG)) { g.strokeStyle = on.includes(k) ? '#fff' : '#161616'; g.lineWidth = 11; g.beginPath(); g.moveTo(i * W + x0, y0); g.lineTo(i * W + x1, y1); g.stroke(); } });
  g.fillStyle = '#fff'; for (const y of [30, 66]) { g.beginPath(); g.arc(10 * W + 32, y, 8, 0, 7); g.fill(); } g.fillRect(11 * W + 16, 42, 32, 12);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
/**
 * The Flux Crystal over the centre spot: a floating gem in two gold rings with four score boards. Glows with the charge of the ball and opens when it drops the ball.
 */
export function createCrystal(ctx, { y = 10.6, scale = 1 } = {}) {
  const { THREE } = ctx, group = new THREE.Group(), turn = new THREE.Group(), Q = (o) => new THREE.MeshStandardMaterial(o);
  const gold = Q({ color: '#f0be5e', roughness: 0.3, metalness: 0.6, emissive: '#7a4a12', emissiveIntensity: 0.55 }), gem = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color('#4ae8ff') }, uPower: { value: 1 }, uTime: { value: 0 } },
    vertexShader: 'varying vec3 vN, vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uColor; uniform float uPower, uTime; varying vec3 vN, vP;
      void main(){ vec3 v = normalize(cameraPosition - vP), n = normalize(vN); float f = pow(1.0 - abs(dot(v, n)), 1.6), s = pow(max(0.0, dot(reflect(-v, n), normalize(vec3(0.4, 0.8, 0.5)))), 18.0), inner = 0.55 + 0.45 * sin(vP.y * 5.0 + uTime * 2.0 + n.x * 6.0);
        vec3 c = uColor * (0.28 + 0.5 * inner * uPower + f * 1.5 * uPower) + vec3(1.0) * s * 1.6 + vec3(1.0) * max(0.0, uPower - 1.5) * 0.45; gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const shape = new THREE.OctahedronGeometry(1, 0); shape.scale(0.82, 1.5, 0.82); const stone = new THREE.Mesh(shape, gem); turn.add(stone);
  const ringA = new THREE.TorusGeometry(1.75, 0.075, 8, 40); ringA.rotateX(Math.PI / 2); const ringB = new THREE.TorusGeometry(1.42, 0.05, 8, 36); ringB.rotateX(1.15);
  const rings = new THREE.Mesh(ringA, gold), inner = new THREE.Mesh(ringB, gold); turn.add(inner);
  // Score boards: four faces, digits in the shader
  const pos = [], uv = [], face = [], idx = [], W = 4.4, H = 1.55, R = 2.35;
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), n = pos.length / 3; for (const [px, py, u, v] of [[-W / 2, 0, 0, 0], [W / 2, 0, 1, 0], [W / 2, H, 1, 1], [-W / 2, H, 0, 1]]) { const z = R - (py / H) * -0.28; pos.push(px * c + z * s, py + 1.5, -px * s + z * c); uv.push(u, v); face.push(k); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const board = new THREE.BufferGeometry(); board.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); board.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); board.setIndex(idx);
  const digits = digitStrip(THREE), show = new Float32Array(8), panel = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uDigits: { value: digits }, uShow: { value: show }, uBlue: { value: new THREE.Color('#58a8ff') }, uRed: { value: new THREE.Color('#ff6070') }, uClock: { value: new THREE.Color('#ffd98a') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `uniform sampler2D uDigits; uniform float uShow[8]; uniform vec3 uBlue, uRed, uClock; varying vec2 vUv;
      float digit(vec2 p, float d){ if (d < -0.5 || p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 0.0; return texture2D(uDigits, vec2((d + p.x) / 12.0, p.y)).r; }
      void main(){
        vec2 p = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y); vec3 c = vec3(0.012, 0.018, 0.055);
        vec2 e = min(p, 1.0 - p) * vec2(4.4, 1.55); float rim = smoothstep(0.09, 0.05, min(e.x, e.y)), line = smoothstep(0.02, 0.0, abs(min(e.x, e.y) - 0.14));
        float y = (p.y - 0.17) / 0.66;
        c += uBlue * (digit(vec2((p.x - 0.045) / 0.115, y), uShow[0]) + digit(vec2((p.x - 0.155) / 0.115, y), uShow[1])) * 1.5;
        c += uRed * (digit(vec2((p.x - 0.73) / 0.115, y), uShow[6]) + digit(vec2((p.x - 0.84) / 0.115, y), uShow[7])) * 1.5;
        float yc = (p.y - 0.27) / 0.46; for (int i = 0; i < 4; i++) c += uClock * digit(vec2((p.x - 0.315 - float(i) * 0.094) / 0.09, yc), uShow[2 + i]) * 1.4;
        c += vec3(0.29, 0.91, 1.0) * line * 0.9; c = mix(c, vec3(0.95, 0.68, 0.30) * (0.7 + 0.5 * p.y), rim);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const boards = new THREE.Mesh(board, panel);
  group.add(turn, rings, boards); group.position.y = y; group.scale.setScalar(scale); group.name = 'crystal'; stone.castShadow = false;
  const white = new THREE.Color('#ffffff'), wanted = new THREE.Color(); let open = 0;
  return {
    group, y,
    /** Bright flash and a hop when it lets the ball go */
    drop() { open = 1; },
    update(dt, frame, time) {
      const o = frame.ball, charge = o?.charge ?? 0, info = frame.info?.score ?? [0, 0], surge = frame.surge;
      wanted.set(charge ? ELEMENT[FLIGHTS[o.el]] ?? '#4ae8ff' : surge ? '#ff8a5a' : '#4ae8ff'); if (charge === 3) wanted.lerp(white, 0.6);
      gem.uniforms.uColor.value.lerp(wanted, Math.min(1, dt * 6));
      open *= Math.exp(-dt * 1.8);
      const beat = charge === 3 ? 0.6 + 0.6 * Math.abs(Math.sin(time * (6 + (5 - Math.min(5, o.fuse || 5)) * 3))) : 0;
      gem.uniforms.uPower.value += (0.85 + charge * 0.42 + beat + open * 2.5 - gem.uniforms.uPower.value) * Math.min(1, dt * 12); gem.uniforms.uTime.value = time;
      turn.rotation.y = time * 0.5; turn.position.y = Math.sin(time * 1.1) * 0.12 + open * 0.5; inner.rotation.x = time * 0.7; stone.scale.setScalar(1 + open * 0.25 + beat * 0.05);
      const two = (v, i) => { const n = Math.min(99, Math.max(0, v | 0)); show[i] = n > 9 ? Math.floor(n / 10) : -1; show[i + 1] = n % 10; };
      two(info[0], 0); if (info[1] > 9) { show[6] = Math.floor(info[1] / 10); show[7] = info[1] % 10; } else { show[6] = info[1] | 0; show[7] = -1; }
      const t = Math.ceil(Math.max(0, frame.clock)), m = Math.floor(t / 60), s = t % 60; show[2] = m > 9 ? 9 : m; show[3] = 10; show[4] = Math.floor(s / 10); show[5] = s % 10;
    },
    dispose() { for (const g of [shape, ringA, ringB, board]) g.dispose(); for (const x of [gold, gem, panel, digits]) x.dispose(); },
  };
}
