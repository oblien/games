// The grass: one octagon, one draw call. Stripes, lines, gold inlays and worn spots are drawn in the shader, so they stay sharp at any distance. Owner: arena.
import { patchMaterial } from '../../../../../shared/gfx.js';
import { wallCorners } from './shape.js';

/** Colours per arena, linear multipliers live in the shader. */
export const TURF = {
  colosseum: { dark: '#2c7d43', light: '#54ab58', line: '#fff3cf', gold: '#f0bd5c', worn: '#93894a', glow: 0, tile: 5.2 },
  skyforge: { dark: '#2f7d72', light: '#4fa88c', line: '#ffd98a', gold: '#f3c56a', worn: '#7f8a5a', glow: 0.25, tile: 5.2 },
  undercage: { dark: '#1d3f4a', light: '#2a5a5e', line: '#7dfce6', gold: '#c58bff', worn: '#3d4450', glow: 1.5, tile: 4.2 },
};

export function createPitch(ctx, a, look = TURF[a.id]) {
  const { THREE, assets } = ctx, shape = new THREE.Shape(wallCorners(a.id).map(([x, z]) => new THREE.Vector2(x, -z)));
  const geometry = new THREE.ShapeGeometry(shape); geometry.rotateX(-Math.PI / 2);
  const map = assets.get('arena/turf.webp', 'texture'); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
  const C = (hex) => ({ value: new THREE.Color(hex) });
  const uniforms = {
    uTurf: { value: map }, uHalf: { value: new THREE.Vector4(a.halfW, a.halfL, a.halfW + a.halfL - a.corner, look.tile) }, uZone: { value: new THREE.Vector4(a.zone[0] / 2, a.halfL - a.zone[1], a.halfW > 14 ? 6 : 3.6, look.glow) },
    uDark: C(look.dark), uLight: C(look.light), uLine: C(look.line), uGold: C(look.gold), uWorn: C(look.worn),
    /** Light of up to three charged balls on the grass: x, z, strength, 1 / reach. Cheap replacement of point lights. */
    uGlow: { value: [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)] }, uGlowColor: { value: [new THREE.Color(), new THREE.Color(), new THREE.Color()] },
    /** x, z of the hero: a soft pool of light keeps the eye there. z = strength */
    uFocus: { value: new THREE.Vector3(0, 0, 1) }, uIce: { value: 0 }, uFar: { value: 1 },
  };
  const material = new THREE.MeshLambertMaterial();
  patchMaterial(material, 'pitch', {
    uniforms,
    vertexHead: 'varying vec3 vPitch;', world: 'vPitch = gfxWorld.xyz;',
    fragmentHead: /* glsl */ `
      varying vec3 vPitch; uniform sampler2D uTurf; uniform vec4 uHalf, uZone; uniform vec3 uDark, uLight, uLine, uGold, uWorn, uFocus; uniform vec4 uGlow[3]; uniform vec3 uGlowColor[3]; uniform float uIce, uFar;
      float pitchLight = 0.0;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
      float ink(float d, float w, float aa){ return clamp((w - d) / aa + 0.5, 0.0, 1.0) * min(1.0, 2.2 * w / aa); }`,
    color: /* glsl */ `
      vec2 p = vPitch.xz, q = abs(p); float aa = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))) * 0.8 + 0.002;
      vec3 t1 = texture2D(uTurf, p / uHalf.w).rgb, t2 = texture2D(uTurf, p.yx / (uHalf.w * 4.7) + 0.31).rgb;
      float fine = dot(t1, vec3(0.35, 0.9, 0.35)) / 0.17, wide = dot(t2, vec3(0.35, 0.9, 0.35)) / 0.17;   // about 1 on average
      float edge = uHalf.y / 6.0, bands = smoothstep(-0.10, 0.10, sin(p.y * 3.14159 / edge)), cross = smoothstep(-0.12, 0.12, sin(p.x * 3.14159 / 3.8));
      vec3 grass = mix(uDark, uLight, clamp(0.12 + bands * 0.55 + cross * 0.16 + (wide - 1.0) * 0.32, 0.0, 1.0));
      grass *= 0.48 + 0.56 * fine;
      grass = mix(grass, t1 * vec3(1.05, 1.25, 1.0) * (0.75 + 0.5 * bands), 0.22);
      // worn places: goal mouths and the centre spot
      float mouth = length(vec2(p.x * 0.55, (q.y - uHalf.y + 0.9) * 0.9)), spot = length(p) * 1.3, worn = max(smoothstep(2.3, 0.5, mouth + (fine - 1.0) * 0.7), 0.55 * smoothstep(1.5, 0.3, spot + (fine - 1.0) * 0.5));
      grass = mix(grass, uWorn * (0.55 + 0.45 * fine), worn * 0.5);
      // white lines
      float inset = 0.3, w = 0.062, d = abs(max(max(q.x - uHalf.x + inset, q.y - uHalf.y + inset), (q.x + q.y - uHalf.z) * 0.70711 + inset));
      float inner = max(max(q.x - uHalf.x + inset, q.y - uHalf.y + inset), (q.x + q.y - uHalf.z) * 0.70711 + inset);
      float r = length(p), line = ink(d, w, aa), soft = 0.0;
      if (inner < 0.0) {
        line = max(line, ink(q.y, w, aa));
        line = max(line, ink(abs(r - uZone.z), w, aa));
        vec2 z = vec2(q.x - uZone.x, uZone.y - q.y);
        line = max(line, ink(abs(max(z.x, z.y)), w, aa));
        line = max(line, ink(abs(max(q.x - uZone.x * 0.52, uHalf.y - q.y - uZone.x * 0.36)), w * 0.8, aa) * 0.9);
        float bow = length(vec2(q.x, q.y - uZone.y - uZone.x * 0.2)); if (q.y < uZone.y) line = max(line, ink(abs(bow - uZone.x * 0.52), w, aa));
        // quiet second drawing in the centre circle, as on the original pitch
        float k = uZone.z / 6.0; soft = ink(abs(r - 5.62 * k), 0.028, aa) + ink(abs(r - 2.9 * k), 0.028, aa);
        vec2 s = vec2(p.x * 0.70711 + p.y * 0.70711, p.y * 0.70711 - p.x * 0.70711); soft += ink(abs(max(abs(s.x), abs(s.y)) - 3.96 * k), 0.026, aa) + ink(abs(max(q.x, q.y) - 3.96 * k), 0.026, aa);
      }
      float chalk = 0.80 + 0.20 * clamp(fine, 0.0, 1.4);
      grass = mix(grass, uLine * 0.92, line * chalk * 0.93);
      grass = mix(grass, uLine, clamp(soft, 0.0, 1.0) * 0.32);
      // gold inlays: star at the centre spot, diamonds where the circle meets the halfway line, chevrons in the corners
      float star = min(q.x + q.y * 2.6, q.x * 2.6 + q.y), gold = ink(star, 0.62, aa * 2.0) + ink(abs(r - 0.78), 0.05, aa);
      gold = max(gold, ink(abs(q.x - uZone.z) * 1.0 + q.y * 0.6, 0.24, aa));
      gold = max(gold, ink((abs(q.x - uZone.x) + abs(q.y - uZone.y)), 0.2, aa));
      float corner = (uHalf.z - q.x - q.y) * 0.70711, along = abs((q.x - uHalf.x) - (q.y - uHalf.y)) * 0.70711;
      gold = max(gold, ink(abs(corner - 0.95 - along * 0.35), 0.055, aa) * step(along, 1.6)); gold = max(gold, ink(abs(corner - 0.62) + along * 0.8, 0.17, aa));
      gold = clamp(gold, 0.0, 1.0);
      vec3 metal = uGold * (0.62 + 0.5 * smoothstep(0.0, 1.0, fract((p.x + p.y) * 1.7)) + 0.35 * smoothstep(0.35, 0.0, star));
      grass = mix(grass, metal, gold * 0.92);
      pitchLight = max(max(line, soft * 0.4), gold * 0.8) * uZone.w;
      grass = mix(grass, vec3(0.62, 0.86, 1.0) * (0.55 + 0.35 * wide), uIce);
      // darker at the foot of the walls
      grass *= 0.66 + 0.34 * smoothstep(0.0, 1.5, -(inner - inset));
      diffuseColor.rgb = grass;`,
    light: /* glsl */ `
      float pool = exp(-dot(vPitch.xz - uFocus.xy, vPitch.xz - uFocus.xy) / 95.0) * uFocus.z;
      outgoingLight *= 0.9 + 0.24 * pool;
      for (int i = 0; i < 3; i++) { vec2 g = vPitch.xz - uGlow[i].xy; outgoingLight += (diffuseColor.rgb * 1.5 + 0.05) * uGlowColor[i] * uGlow[i].z / (1.0 + dot(g, g) * uGlow[i].w); }
      outgoingLight += diffuseColor.rgb * pitchLight;`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true; mesh.name = 'pitch'; mesh.userData.noMerge = true;
  return { mesh, uniforms, dispose() { geometry.dispose(); material.dispose(); } };
}
