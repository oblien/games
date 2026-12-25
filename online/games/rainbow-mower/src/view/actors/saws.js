// All saw blades of the match in one instanced draw. Seven skins and a glow live in one atlas that is painted at start-up.
import * as THREE from 'three';
import { SAWS } from '../../content.js';

const GLOW = 7, INK = '#2a1840', TAU = Math.PI * 2;
/** Glow behind the blades per skin: [colour, strength]. */
export const SAW_GLOW = { steel: ['#ffffff', 0], gold: ['#ffd866', 0.35], emerald: ['#3dffa2', 0.55], plasma: ['#ff4fe0', 0.8], storm: ['#6fe8ff', 0.85], prism: ['#ffffff', 0.9], pizza: ['#ffb45a', 0.15] };

function paintAtlas() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const g = canvas.getContext('2d');
  const radial = (stops, r = 120) => { const f = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [k, c] of stops) f.addColorStop(k, c); return f; };
  const circle = (r, fill, line, width = 0) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); if (fill) (g.fillStyle = fill), g.fill(); if (line) (g.strokeStyle = line), (g.lineWidth = width), g.stroke(); };
  const gear = (teeth, inner, hook, fill, line = INK) => {
    g.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU, s = TAU / teeth;
      g.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
      g.quadraticCurveTo(Math.cos(a + s * 0.15) * 112, Math.sin(a + s * 0.15) * 112, Math.cos(a + s * (0.5 + 0.4 * hook)) * 118, Math.sin(a + s * (0.5 + 0.4 * hook)) * 118);
    }
    g.closePath();
    g.lineJoin = 'round';
    (g.strokeStyle = line), (g.lineWidth = 12), g.stroke();
    (g.fillStyle = fill), g.fill();
  };
  const hub = (c = '#5a6484') => (circle(26, c, INK, 7), circle(10, '#ffffff', INK, 5));
  const draw = {
    steel() {
      gear(12, 92, 0.35, radial([[0, '#f8fbff'], [0.55, '#cfdaea'], [0.8, '#eef4fc'], [1, '#93a4bf']]));
      circle(70, null, '#a9b7cc', 5);
      for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * TAU) / 4 + 0.5); g.translate(52, 0); circle(8, '#8494ad', INK, 4); g.restore(); }
      hub('#ff4d42');
    },
    gold() {
      gear(14, 88, 0.5, radial([[0, '#fffbe0'], [0.45, '#ffd23f'], [0.75, '#ffe88a'], [1, '#f09a00']]));
      circle(74, null, '#c97a00', 5);
      g.fillStyle = '#fff6c4';
      g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 62, a = (i / 10) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
      g.strokeStyle = '#c97a00'; g.lineWidth = 4; g.stroke();
      hub('#2f7bff');
    },
    emerald() {
      gear(8, 78, 0.75, radial([[0, '#eafff4'], [0.5, '#3dffa2'], [1, '#00a558']]));
      g.strokeStyle = '#c9ffe4'; g.lineWidth = 5;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a + 0.3) * 74, Math.sin(a + 0.3) * 74); g.lineTo(Math.cos(a + 0.78) * 30, Math.sin(a + 0.78) * 30); g.stroke(); }
      hub('#1c2b52');
    },
    plasma() {
      gear(6, 66, 1, radial([[0, '#ffffff'], [0.35, '#ff9df0'], [0.7, '#ff4fe0'], [1, '#8a1fff']]));
      g.strokeStyle = '#ffe3fb'; g.lineWidth = 6; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { g.beginPath(); for (let k = 0; k < 14; k++) { const a = (i / 3) * TAU + k * 0.19, r = 26 + k * 4.4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
      hub('#3a1466');
    },
    storm() {
      gear(18, 86, 0.6, radial([[0, '#ffffff'], [0.4, '#8ffbff'], [0.8, '#4fc4ff'], [1, '#1b7ce0']]));
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) { g.save(); g.rotate((i / 3) * TAU); g.beginPath(); for (const [x, y] of [[30, -8], [62, -18], [54, -2], [88, -6], [48, 20], [54, 4], [28, 8]]) g.lineTo(x, y); g.closePath(); g.fill(); g.strokeStyle = '#12182e'; g.lineWidth = 3; g.stroke(); g.restore(); }
      hub('#12182e');
    },
    prism() {
      const f = g.createConicGradient ? g.createConicGradient(0, 0, 0) : radial([[0, '#fff'], [1, '#ff7ad9']]);
      if (g.createConicGradient) ['#ff5a5a', '#ffb52e', '#ffe94a', '#5aff7a', '#4fc8ff', '#9a5aff', '#ff5a5a'].forEach((c, i) => f.addColorStop(i / 6, c));
      gear(5, 60, 0.9, f);
      circle(56, radial([[0, '#ffffff'], [0.7, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']], 56));
      hub('#fff6ff');
    },
    pizza() {
      circle(114, '#c97a2a', INK, 10);
      circle(100, '#d9401f');
      circle(93, radial([[0, '#ffe07a'], [1, '#ffc23c']], 93));
      for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 18 + ((i * 37) % 70); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); circle(4 + (i % 3) * 2, i % 2 ? '#ffeeb0' : '#f7a92e'); g.restore(); }
      for (const [a, r] of [[0.3, 62], [1.3, 66], [2.35, 60], [3.4, 66], [4.4, 62], [5.4, 66], [2.9, 24]]) { g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); circle(17, '#c9301c', '#8a1a10', 4); g.translate(-4, -5); circle(4, '#ef6a4a'); g.restore(); }
      g.fillStyle = '#3f9a3a'; for (const [a, r] of [[0.85, 40], [2, 84], [3.9, 40], [5, 32]]) { g.save(); g.rotate(a); g.translate(r, 0); g.beginPath(); g.ellipse(0, 0, 12, 6, 0.6, 0, TAU); g.fill(); g.restore(); }
      g.strokeStyle = '#a8551c'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = (i / 8) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); g.lineTo(-Math.cos(a) * 112, -Math.sin(a) * 112); g.stroke(); }
    },
  };
  SAWS.slice(0, 7).forEach((s, i) => {
    g.save();
    g.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128);
    (draw[s.id] ?? draw.steel)();
    g.restore();
  });
  g.translate(3 * 256 + 128, 256 + 128);
  circle(126, radial([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']], 126));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createSaws(scene, { uTime }, max = 160) {
  const geometry = new THREE.InstancedBufferGeometry(), at = new Float32Array(max * 4), look = new Float32Array(max * 4), paint = new Float32Array(max * 4);
  const dynamic = (list) => new THREE.InstancedBufferAttribute(list, 4).setUsage(THREE.DynamicDrawUsage), A = [dynamic(at), dynamic(look), dynamic(paint)];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3));
  geometry.setAttribute('aAt', A[0]).setAttribute('aLook', A[1]).setAttribute('aPaint', A[2]).setIndex([0, 2, 1, 0, 3, 2]);
  geometry.instanceCount = 0;
  const map = paintAtlas(), material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { uTime, uMap: { value: map } },
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
    vertexShader: /* glsl */ `
      attribute vec4 aAt, aLook, aPaint; varying vec2 vUv, vWay; varying vec4 vPaint; varying float vGlow, vHue;
      void main(){
        float c = cos(aLook.x), s = sin(aLook.x);
        vec3 p = vec3(position.x * c + position.z * s, 0.0, position.z * c - position.x * s) * aAt.w;
        p.y += p.z * aLook.w; // tilt of a thrown saw
        gl_Position = projectionMatrix * viewMatrix * vec4(aAt.xyz + p, 1.0);
        vUv = (vec2(mod(aLook.y, 4.0), 1.0 - floor(aLook.y / 4.0)) + position.xz * 0.488 + 0.5) * vec2(0.25, 0.5);
        vWay = p.xz / aAt.w; vPaint = aPaint; vGlow = step(6.5, aLook.y); vHue = aLook.z;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uTime; varying vec2 vUv, vWay; varying vec4 vPaint; varying float vGlow, vHue;
      vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
      void main(){
        vec4 t = texture2D(uMap, vUv);
        float d = length(vWay), a = t.a * vPaint.a;
        if (a < 0.02) discard;
        vec3 tint = vHue > 0.0 ? mix(hue(uTime * 0.7 + vHue), vec3(1.0), 0.18) : vPaint.rgb;
        // Turned metal catches the light in two still beams while the blade spins below them.
        float beam = pow(abs(dot(vWay / max(d, 0.001), vec2(0.6, 0.8))), 18.0) * smoothstep(0.2, 0.4, d);
        vec3 c = mix(t.rgb * tint + beam * 0.5, tint, vGlow);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - vGlow * 0.8));
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'saw blades';
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.visible = false;
  scene.add(mesh);
  let n = 0;
  const glows = SAWS.map((s) => ({ color: new THREE.Color((SAW_GLOW[s.id] ?? SAW_GLOW.steel)[0]), k: (SAW_GLOW[s.id] ?? SAW_GLOW.steel)[1] })), white = new THREE.Color('#ffffff');
  function write(x, y, z, r, angle, cell, hue, tilt, c, alpha) {
    if (n >= max) return;
    const o = n++ * 4;
    at[o] = x; at[o + 1] = y; at[o + 2] = z; at[o + 3] = r;
    look[o] = angle; look[o + 1] = cell; look[o + 2] = hue; look[o + 3] = tilt;
    paint[o] = c.r; paint[o + 1] = c.g; paint[o + 2] = c.b; paint[o + 3] = alpha;
  }
  return {
    mesh, map,
    begin: () => (n = 0),
    /** skin: index in SAWS. hue: 0 normal, above 0 rainbow. power: extra glow 0..1 in `glow` (MEGA SAW) */
    add(x, y, z, r, angle, skin, hue = 0, power = 0, glow = null, tilt = 0) {
      const g = glows[skin] ?? glows[0], k = Math.max(g.k, power, hue > 0 ? 0.9 : 0);
      if (k > 0.02) write(x, y - 0.12, z, r * 1.55, 0, GLOW, hue || (skin === 5 ? 0.01 : 0), tilt, power > g.k && glow ? glow : g.color, k * 0.62);
      write(x, y, z, r, angle, skin, hue, tilt, white, 1);
    },
    end() {
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      if (n) for (const a of A) (a.clearUpdateRanges(), a.addUpdateRange(0, n * 4), (a.needsUpdate = true));
    },
    count: () => n,
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
      map?.dispose();
    },
  };
}
