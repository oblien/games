// The surface of a fighter: the hand-painted colours of the original, cloth in the colour of the team, a bright edge that lifts the body
// off the sand, and everything that can happen to a skin for a moment: hit flash, frost, poison, fire, an ultimate, vanishing.
// One shader for all five bodies and their weapons, everything that differs is a uniform. Colour masks are those of the original
// (characters-BtbWIVTV.js: tc, ac, oc, dc).
import * as THREE from 'three';
import { patchMaterial } from '../../../../shared/gfx.js';

/**
 * Which paint on the texture is team cloth. kind 0 red, 1 plum, 2 blue. home: the team whose colour the original already has.
 * face: [height, depth, half width] of the face in rest pose, keeps red cheeks and war paint. haft: weapon paint only above this height
 */
const CLOTH = {
  warrior: { kind: 0, home: 0, yellow: 0.3, face: [1.62, 0.05, 0.17], haft: 0.74 },
  shaman: { kind: 2, home: 1, yellow: 0.17, face: null, haft: 9 },
  rogue: { kind: 1, home: -1, yellow: 0.17, face: null, haft: 0 },
  mage: { kind: 2, home: 1, yellow: 0.17, face: null, haft: 9 },
  paladin: { kind: 2, home: 1, yellow: 0.17, face: null, haft: 0 },
};
/** Cloth colours of the two teams, close to the banners. Free-for-all paints everybody in his own colour. */
const TEAM_PAINT = ['#dd3a24', '#2f63dd'];

const HEAD = /* glsl */ `
  varying vec3 vRest;
  uniform vec3 uPaint; uniform float uPainted; uniform vec4 uCloth; uniform vec4 uFace; uniform vec3 uEdge; uniform vec4 uFlash; uniform vec4 uTint; uniform vec4 uAura;
  uniform float uFade; uniform float uNight; uniform float uClock; uniform float uFill;
  float ss(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
  float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  float hash31(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise3(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float clothMask(vec3 c, float m, float sat) {
    float rg = (c.r - c.g) / m, gb = (c.g - c.b) / m, k;
    if (uCloth.x < 0.5) k = ss(0.62, 0.72, rg) * ss(uCloth.y, uCloth.y - 0.07, gb) * ss(0.72, 0.84, sat);
    else if (uCloth.x < 1.5) k = ss(-0.05, -0.13, gb) * ss(0.42, 0.6, sat);
    else k = ss(-0.1, -0.24, gb) * ss(0.34, 0.5, sat) * ss(0.32, 0.2, c.g / m);
    if (uFace.w > 0.5) k *= 1.0 - ss(uFace.x, uFace.x + 0.03, vRest.y) * ss(uFace.y, uFace.y + 0.03, vRest.z) * ss(uFace.z + 0.02, uFace.z, abs(vRest.x));
    if (uCloth.z > 0.0) k *= ss(uCloth.z, uCloth.z + 0.04, vRest.y);
    return k;
  }`;
const COLOR = /* glsl */ `
  if (uFade > 0.001) {
    float rim0 = 1.0 - clamp(abs(dot(normalize(vViewPosition), normalize(vNormal))), 0.0, 1.0);
    float wave = noise3(vRest * vec3(7.0, 4.0, 7.0) - vec3(0.0, uClock * 0.9, 0.0));
    float keep = mix(1.0, 0.1 + 0.75 * smoothstep(0.3, 0.9, rim0) + 0.35 * smoothstep(0.62, 0.8, wave), uFade);
    if (grain(gl_FragCoord.xy) > keep) discard;
  }
  vec3 E = diffuseColor.rgb;
  float mx = max(E.r, max(E.g, E.b)), m = max(mx, 0.01), sat = (mx - min(E.r, min(E.g, E.b))) / m;
  if (uPainted > 0.001) {
    float strong = max(uPaint.r, max(uPaint.g, uPaint.b));
    E = mix(E, mix(vec3(strong), uPaint, ss(0.0, 0.62, sat)) * mx, clothMask(E, m, sat) * uPainted);
    mx = max(E.r, max(E.g, E.b)); m = max(mx, 0.01); sat = (mx - min(E.r, min(E.g, E.b))) / m;
  }
  float red = ss(0.45, 0.75, (E.r - max(E.g, E.b)) / max(E.r, 0.01));
  float green = ss(-0.12, 0.06, (E.g - E.r) / m) * ss(0.35, 0.7, sat);
  float warm = ss(0.1, 0.22, (E.g - E.b) / m) * ss(0.8, 0.62, (E.r - E.g) / m) * ss(0.03, 0.13, mx);
  float blue = ss(0.45, 0.75, (E.b - max(E.r, E.g)) / m);
  float skin = warm * ss(0.94, 0.8, sat);
  vec3 grey = vec3(dot(E, vec3(0.2126, 0.7152, 0.0722)));
  E = mix(grey, E, 1.0 - 0.3 * skin + 0.3 * red + 0.34 * green)
    * mix(vec3(1.0), vec3(0.94, 1.05, 0.95), green) * mix(vec3(1.0), mix(vec3(0.95, 1.06, 1.38), vec3(1.0, 1.02, 1.28), skin), warm) * mix(vec3(1.0), vec3(0.95, 1.2, 1.12), blue);
  E = mix(E, uTint.rgb * (0.25 + 1.1 * max(grey, vec3(0.08))), uTint.a);
  diffuseColor.rgb = max(E, 0.002);`;
const LIGHT = /* glsl */ `
  vec3 V = normalize(vViewPosition), sunV = vec3(0.0, 1.0, 0.0);
  #if NUM_DIR_LIGHTS > 0
    sunV = directionalLights[0].direction;
  #endif
  float facing = clamp(dot(V, normal), 0.0, 1.0), thin = 1.0 - facing;
  float sky = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) * 0.5 + 0.5;
  vec3 skinR = diffuseColor.rgb;
  float edge = pow(thin, 2.4) * (sky * 0.7 + 0.3);
  float behind = pow(thin, 2.2) * clamp(dot(normal, sunV) + 0.45, 0.0, 1.0) * (clamp(-dot(V, sunV), 0.0, 1.0) * 1.2 + 0.15);
  outgoingLight += (skinR * 1.3 + 0.035) * vec3(1.0, 0.8, 0.52) * behind * 1.3 + (skinR * 0.8 + 0.12) * uEdge * edge;
  outgoingLight += skinR * mix(vec3(1.02, 0.74, 0.52), vec3(0.84, 0.96, 1.18), sky) * (facing * 0.45 + 0.55) * uFill;
  if (uAura.a > 0.001) {
    float lick = noise3(vRest * vec3(8.0, 5.0, 8.0) - vec3(0.0, uClock * 2.6, 0.0)) * 0.65 + noise3(vRest * 17.0 - vec3(0.0, uClock * 4.2, 0.0)) * 0.35;
    outgoingLight += uAura.rgb * uAura.a * (pow(thin, 2.0) * 1.1 + ss(0.52, 0.8, lick) * 0.55);
  }
  outgoingLight = mix(outgoingLight, uFlash.rgb * (skinR * 0.5 + 0.85), uFlash.a * (0.45 + 0.55 * thin));
  outgoingLight = mix(outgoingLight, vec3(0.45, 0.62, 1.0) * (0.22 + 1.5 * pow(thin, 1.8)) + skinR * 0.12, uFade * 0.82);
  outgoingLight *= 1.0 - uNight;`;

const clock = { value: 0 };
/** One set of values per body. Body and weapon materials of a fighter read the same set. */
export function createSkin(cls) {
  const c = CLOTH[cls];
  return {
    cls,
    uPaint: { value: new THREE.Color(1, 1, 1) }, uPainted: { value: 0 }, uFace: { value: c.face ? new THREE.Vector4(...c.face, 1) : new THREE.Vector4(0, 0, 0, 0) },
    uEdge: { value: new THREE.Color(1, 1, 1) }, uFlash: { value: new THREE.Vector4(1, 1, 1, 0) }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uAura: { value: new THREE.Vector4(1, 1, 1, 0) },
    uFade: { value: 0 }, uNight: { value: 0 }, uClock: clock, uFill: { value: 0.3 },
  };
}
/** @param {THREE.MeshStandardMaterial} source material of the GLB @param {ReturnType<typeof createSkin>} skin */
export function dress(source, skin, weapon = false) {
  const material = source.clone(), c = CLOTH[skin.cls], { cls, ...uniforms } = skin;
  material.metalness = 0.42;
  material.aoMapIntensity = 0.7;
  material.envMapIntensity = 0.9;
  material.side = THREE.FrontSide;
  if (material.emissiveMap) material.emissiveIntensity = 2.6;
  patchMaterial(material, 'fighter', {
    uniforms: { ...uniforms, uCloth: { value: new THREE.Vector4(c.kind, c.yellow, weapon ? c.haft : 0, 0) }, ...(weapon ? { uFace: { value: new THREE.Vector4() } } : null) },
    vertexHead: 'varying vec3 vRest;', world: 'vRest = position;', fragmentHead: HEAD, color: COLOR, light: LIGHT,
  });
  return material;
}
const ink = new THREE.Color(), pale = new THREE.Color('#fff2dc');
/** Paint cloth and edge in the colour of the side. */
export function paintTeam(skin, team, color, ffa) {
  const own = !ffa && CLOTH[skin.cls].home === team;
  skin.uPainted.value = own ? 0 : 1;
  skin.uPaint.value.set(ffa ? color : (TEAM_PAINT[team] ?? color)).multiplyScalar(1.7);
  skin.uEdge.value.set(color).lerp(pale, 0.28).multiplyScalar(1.5);
}
export function flashSkin(skin, color, amount) {
  ink.set(color);
  skin.uFlash.value.set(ink.r, ink.g, ink.b, amount);
}
export const tickSkins = (time) => (clock.value = time % 600);
