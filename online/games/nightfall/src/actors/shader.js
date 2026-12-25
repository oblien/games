// How an axolotl is drawn: bones and colours come from one row of a texture, so ten of them are one draw call. Toon light from three.js, the rest is painted here.
// Every material is a normal three.js material with patchMaterial() on top, so world.light.patch() can add its lamps and shadows. Owner: actors.
import * as THREE from 'three';
import { patchMaterial, toonRamp } from '../../../../shared/gfx.js';
import { HEAD } from './body.js';
import { ROW } from './rig.js';
import { GRID, CELL } from './faces.js';

const f = (v) => (Number.isInteger(v) ? v + '.0' : String(v));

const SKIN = /* glsl */ `
  uniform highp sampler2D axRows;
  attribute float row; attribute vec3 bone, weight;
  vec4 ax0, ax1, ax2;
  vec4 axGet(int x, int r){ return texelFetch(axRows, ivec2(x, r), 0); }
  void axSkin(){
    int r = int(row + 0.5); ivec3 b = ivec3(bone * 3.0 + 0.5);
    ax0 = axGet(b.x, r) * weight.x; ax1 = axGet(b.x + 1, r) * weight.x; ax2 = axGet(b.x + 2, r) * weight.x;
    if (weight.y > 0.0) { ax0 += axGet(b.y, r) * weight.y; ax1 += axGet(b.y + 1, r) * weight.y; ax2 += axGet(b.y + 2, r) * weight.y; }
    if (weight.z > 0.0) { ax0 += axGet(b.z, r) * weight.z; ax1 += axGet(b.z + 1, r) * weight.z; ax2 += axGet(b.z + 2, r) * weight.z; }
  }
  vec3 axTurn(vec3 n){ return vec3(dot(ax0.xyz, n), dot(ax1.xyz, n), dot(ax2.xyz, n)); }
  vec3 axMove(vec3 p){ vec4 q = vec4(p, 1.0); return vec3(dot(ax0, q), dot(ax1, q), dot(ax2, q)); }`;

const PAINT = /* glsl */ `
  uniform highp sampler2D axRows; uniform sampler2D axFaces; uniform float axTime;
  varying vec3 axRest; varying vec4 axTint; flat varying float axRow;
  vec4 axGet(int x){ return texelFetch(axRows, ivec2(x, int(axRow + 0.5)), 0); }
  vec4 axTile(float id, vec2 uv){
    vec2 q = clamp(uv, 0.012, 0.988);
    return texture2D(axFaces, vec2((mod(id, ${f(GRID)}) + q.x) / ${f(GRID)}, 1.0 - (floor(id / ${f(GRID)} + 0.001) + q.y) / ${f(GRID)}));
  }
  float axIn(float x, float a, float b){ return step(a, x) * step(x, b); }
  float axFade(vec2 p){ ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
    int m = k < 8 ? (k < 4 ? (k == 0 ? 0 : k == 1 ? 8 : k == 2 ? 2 : 10) : (k == 4 ? 12 : k == 5 ? 4 : k == 6 ? 14 : 6)) : (k < 12 ? (k == 8 ? 3 : k == 9 ? 11 : k == 10 ? 1 : 9) : (k == 12 ? 15 : k == 13 ? 7 : k == 14 ? 13 : 5));
    return (float(m) + 0.5) / 16.0; }
  const vec3 AX_INK = vec3(0.0033, 0.0070, 0.0369), AX_YELLOW = vec3(1.0, 0.584, 0.0212), AX_SILVER = vec3(0.624, 0.694, 0.807), AX_SOLE = vec3(0.107, 0.0452, 0.0086);
  vec3 axGlow = vec3(0.0); float axGloss = 0.0, axGhost = 0.0, axDark = 0.0, axFlash = 0.0, axInk = 0.0, axGlass = 0.0;`;

/** Same order as in the texture, see rig.js. Everything small is painted in rest coordinates, so it is sharp at any size. */
const COLOR = /* glsl */ `
  float zone = floor(axTint.w + 0.5); vec3 r = axRest, col; vec4 skin = axGet(${ROW.skin}), gill = axGet(${ROW.gill}), suit = axGet(${ROW.suit}), lids = axGet(${ROW.lids});
  if (skin.w < 0.995 && axFade(gl_FragCoord.xy) > skin.w) discard;
  axGhost = gill.w; axDark = suit.w; axFlash = lids.z; col = suit.rgb;
  if (zone < 0.5) {
    float s = abs(abs(r.x) - 0.115), front = step(0.0, r.z);
    if (r.y > 0.4 && r.y < 0.485) {
      col = AX_YELLOW;
      if (r.y < 0.412 || r.y > 0.473) col = AX_INK;
      else if (front > 0.5 && abs(r.x) < 0.052) col = abs(r.x) > 0.036 ? AX_INK : AX_SILVER;
    } else if (r.y >= 0.485) {
      col = s < 0.024 ? AX_YELLOW : s < 0.034 ? AX_INK : front > 0.5 && abs(r.x) < 0.009 ? AX_SILVER : col;
      if (front > 0.5 && axIn(r.x, 0.032, 0.076) * axIn(r.y, 0.625, 0.655) > 0.5) col = vec3(0.9);
    }
    if (r.y > 0.752) col = mix(col, vec3(1.0), 0.12);
  } else if (zone < 1.5) {
    if (axTint.x > 0.84) col = axTint.x < 0.875 ? AX_INK : mix(col, vec3(1.0), 0.1);
  } else if (zone < 2.5) {
    col = mix(mix(skin.rgb, gill.rgb, clamp(axTint.y, 0.0, 1.0)), vec3(1.0), axTint.x); axGloss = 0.35;
  } else if (zone < 3.5) {
    vec3 d = normalize((r - vec3(${f(HEAD.x)}, ${f(HEAD.y)}, ${f(HEAD.z)})) / vec3(${HEAD.rx}, ${HEAD.ry}, ${HEAD.rz}));
    float lon = atan(d.x, d.z), lat = asin(clamp(d.y, -1.0, 1.0));
    vec2 uv = vec2(0.5 + lon * ${f(HEAD.rx / 1.24)}, 0.5 - (lat - 0.06) * ${f(HEAD.ry / 1.24)});
    vec4 face = axGet(${ROW.face}); float light = axGet(${ROW.misc}).x, muzzle = 1.0 - smoothstep(0.35, 1.25, length(vec2(lon * 0.85, (lat + 0.12) * 1.1)));
    col = mix(skin.rgb, mix(skin.rgb, vec3(1.0), 0.55), muzzle * light);
    // Freckles on the crown tell from above which way it looks.
    vec2 c = vec2(abs(r.x), r.z); float dot1 = min(min(length(c - vec2(0.13, -0.14)) - 0.035, length(c - vec2(0.25, -0.04)) - 0.026), length(c - vec2(0.21, -0.23)) - 0.022);
    if (r.y > ${f(HEAD.y)}) col = mix(col, gill.rgb, (1.0 - smoothstep(-0.006, 0.006, dot1)) * 0.6);
    float ahead = step(0.02, d.z), on = step(0.5, lids.y);
    vec4 m = axTile(${f(CELL.face)} + face.y, uv) * ahead;
    vec2 eye = vec2(uv.x - face.z * 0.035, 0.4531 + (uv.y + face.w * 0.03 - 0.4531) / max(0.07, lids.x));
    vec4 e = axTile(mix(face.x, ${f(CELL.glow)}, on), mix(eye, uv, on)) * ahead;
    col = mix(col * (1.0 - m.a) + m.rgb, vec3(0.0), on * e.a);
    col = mix(col * (1.0 - e.a) + e.rgb, col, on);
    axGlow = e.rgb * on * lids.y * 2.6; axInk = max(m.a, e.a); axGloss = 0.75 * (1.0 - axInk);
  } else if (zone < 4.5) {
    // Feathers: dark between the frills, a light rib in the middle.
    col = mix(mix(gill.rgb, skin.rgb, 0.3 * (1.0 - axTint.y)), gill.rgb * vec3(0.4, 0.38, 0.46), smoothstep(0.35, 1.0, axTint.x) * (1.0 - axTint.z) * 0.75);
    col = mix(col, skin.rgb, (1.0 - smoothstep(0.12, 0.3, axTint.x)) * 0.35); axGloss = 0.3;
  } else if (zone < 5.5) {
    vec4 boot = axGet(${ROW.boot}), boot2 = axGet(${ROW.boot2}); col = boot.rgb;
    if (boot.w > 1.5) { vec3 q = floor(r * 15.0); float h = fract(sin(dot(q, vec3(12.9, 78.2, 37.7))) * 43.7 + axTime * 0.6); col = h < 0.5 ? boot.rgb : boot2.rgb; axGlow += col * step(0.86, h) * 0.9; }
    else if (boot.w > 0.5) col = fract((r.y * 0.75 + r.z * 0.35 + 1.0) * 9.0) > 0.5 ? boot2.rgb : col;
    if (r.y > 0.262) col = r.y < 0.27 ? AX_INK : mix(col, vec3(1.0), 0.22);
    if (r.y < 0.043) col = r.y < 0.034 ? AX_SOLE : AX_INK;
    if (r.y > 0.1 && r.z > 0.03 && r.z < 0.29) col = mix(col, AX_INK, 0.92 * axTile(${f(CELL.sign)} + boot2.w, vec2(0.5 + (abs(r.x) - 0.16) * sign(r.x) / 0.2, 0.5 + (r.z - 0.155) / 0.2)).a);
    axGloss = 0.8;
  } else if (zone < 6.5) col *= 0.86;
  else { col = axTint.rgb; axGloss = zone < 7.5 ? 0.25 : 0.9; if (zone > 8.5 && zone < 9.5) axGlow = col * 0.9; axGlass = step(9.5, zone); }
  diffuseColor.rgb = col;`;

/** Rim, gloss, glow, figure in the dark, ghost. Runs just before the picture is written. */
const LIGHT = /* glsl */ `
  float face1 = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), up1 = 0.3 + 0.7 * smoothstep(-0.25, 0.75, dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  float rim1 = smoothstep(0.32, 0.4, pow(1.0 - face1, 2.6)) * up1, spot1 = smoothstep(0.962, 0.972, dot(normal, vec3(-0.38, 0.62, 0.685)));
  outgoingLight += axRim * rim1 + vec3(spot1 * axGloss);
  if (axGlass > 0.5) { float edge = 1.0 - face1; if (edge < 0.56 && spot1 < 0.5 && !(edge > 0.4 && edge < 0.47 && normal.x < -0.2 && normal.y > 0.0)) discard; outgoingLight = edge > 0.8 ? AX_INK : mix(axTint.rgb, vec3(1.0), spot1 + 0.35); }
  outgoingLight = mix(outgoingLight, vec3(0.012 + rim1 * 0.35, 0.010, 0.035 + rim1 * 0.12), axDark) + axGlow;
  outgoingLight = mix(outgoingLight, vec3(1.0), axFlash);`;
const GHOST = /* glsl */ `
  float lum = dot(outgoingLight, vec3(0.3, 0.5, 0.2)), veil = smoothstep(0.1, 0.75, 1.0 - face1);
  outgoingLight = outgoingLight * vec3(0.38, 0.5, 0.55) + vec3(0.18, 0.36, 0.4) * lum + vec3(0.0, 0.1, 0.14) + vec3(0.34, 0.95, 0.92) * veil * 0.55;
  diffuseColor.a = clamp(0.4 + veil * 0.5 + axInk * 0.45 + spot1 * 0.4, 0.0, 0.96);`;

/** @param {import('three').Texture} rows @param {import('three').Texture} faces @param {number} ink width of the lines */
export function createSkins(rows, faces, ink = 0.27) {
  const share = { axRows: { value: rows }, axFaces: { value: faces }, axTime: { value: 0 }, axRim: { value: new THREE.Color(0.24, 0.27, 0.3) }, axView: { value: new THREE.Vector2(390, 844) }, axWide: { value: ink }, axColor: { value: new THREE.Color('#0b1436') } };
  const prepare = (material, name, parts) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, share);
      for (const [at, code] of Object.entries(parts)) shader.vertexShader = shader.vertexShader.replace('#include <' + at + '>', code);
    };
    material.customProgramCacheKey = () => 'axolotl-' + name;
    return material;
  };
  const body = { beginnormal_vertex: 'axSkin(); vec3 objectNormal = axTurn(normal);', begin_vertex: 'vec3 transformed = axMove(position); axRest = position; axTint = vec4(tint, zone); axRow = row;' };
  const skin = (ghost) => {
    const m = prepare(new THREE.MeshToonMaterial({ gradientMap: toonRamp(3), transparent: ghost, side: THREE.FrontSide }), ghost ? 'ghost' : 'body', body);
    patchMaterial(m, ghost ? 'ax-ghost' : 'ax-body', {
      vertexHead: SKIN + 'attribute vec3 tint; attribute float zone; varying vec3 axRest; varying vec4 axTint; flat varying float axRow;',
      fragmentHead: PAINT + 'uniform vec3 axRim;', color: COLOR, light: LIGHT + (ghost ? GHOST : ''),
    });
    m.userData.kind = 'crowd';
    return m;
  };
  const line = prepare(new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: '#0b1436' }), 'ink', {
    begin_vertex: 'axSkin(); vec3 transformed = axMove(position); vec3 axN = axTurn(hull);',
    project_vertex: `#include <project_vertex>
      vec2 axDir = (projectionMatrix * vec4(mat3(modelViewMatrix) * axN, 0.0)).xy;
      float axSize = projectionMatrix[1][1] * axView.y * 0.5 / max(0.1, gl_Position.w);
      gl_Position.xy += axDir / max(length(axDir), 1e-4) * axWide * sqrt(axSize) * 2.0 / axView * gl_Position.w;
      axGone = texelFetch(axRows, ivec2(${ROW.skin}, int(row + 0.5)), 0).w; if (zone > 9.5) gl_Position = vec4(0.0, 0.0, 9.0, 1.0);`,
  });
  // The outline is always written after our own part, also when world.light.patch replaces the projection.
  patchMaterial(line, 'ax-ink', {
    vertexHead: SKIN + 'attribute vec3 hull; attribute float zone; uniform vec2 axView; uniform float axWide; varying float axGone;',
    fragmentHead: 'varying float axGone; float axNoise(vec2 p){ return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }', color: 'if (axGone < 0.995 && axNoise(gl_FragCoord.xy) > axGone) discard;',
  });
  line.userData.kind = 'ink';
  const depth = prepare(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'depth', { begin_vertex: 'axSkin(); vec3 transformed = axMove(position);' });
  patchMaterial(depth, 'ax-depth', { vertexHead: SKIN });
  return { solid: skin(false), ghost: skin(true), line, depth, uniforms: share };
}

/** Toon material for props of the scenes: colour from the attribute tint, gloss from zone. */
export function propMaterial(options = {}) {
  const { glow = 0, ...rest } = options, m = new THREE.MeshToonMaterial({ gradientMap: toonRamp(3), ...rest }), axGlowK = { value: glow };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.axGlowK = axGlowK;
  };
  m.customProgramCacheKey = () => 'axolotl-prop';
  patchMaterial(m, 'ax-prop', {
    vertexHead: 'attribute vec3 tint; attribute float zone; varying vec4 axTint;', world: 'axTint = vec4(tint, zone);',
    fragmentHead: 'varying vec4 axTint; uniform float axGlowK;', color: 'diffuseColor.rgb *= axTint.rgb;',
    light: `float face1 = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0); float gloss = axTint.w > 7.5 && axTint.w < 8.5 ? 0.6 : 0.12;
      outgoingLight += smoothstep(0.962, 0.972, dot(normal, vec3(-0.38, 0.62, 0.685))) * gloss + smoothstep(0.32, 0.4, pow(1.0 - face1, 2.6)) * 0.12;
      if (axTint.w > 8.5) outgoingLight = diffuseColor.rgb * 1.5; outgoingLight += diffuseColor.rgb * axGlowK;`,
  });
  m.userData.kind = 'prop', m.userData.glow = axGlowK;
  return m;
}
/** Ink line around props. */
export function propInk(view, wide = 0.36, color = '#0b1436') {
  const m = new THREE.MeshBasicMaterial({ side: THREE.BackSide, color });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { axView: view, axWide: { value: wide } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 hull; uniform vec2 axView; uniform float axWide;').replace('#include <project_vertex>', `#include <project_vertex>
      vec2 axDir = (projectionMatrix * vec4(mat3(modelViewMatrix) * hull, 0.0)).xy; float axSize = projectionMatrix[1][1] * axView.y * 0.5 / max(0.1, gl_Position.w);
      gl_Position.xy += axDir / max(length(axDir), 1e-4) * axWide * sqrt(axSize) * 2.0 / axView * gl_Position.w;`);
  };
  m.customProgramCacheKey = () => 'axolotl-prop-ink';
  m.userData.kind = 'propInk';
  return m;
}
