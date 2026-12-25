// The cloth: toon shading, team colours painted through a mask, cool rim, and everything a body wears for a moment (frost, sparks, soot, ghost). One shader program for all bodies. Owner: heroes.
import { toonRamp } from '../../../../../shared/gfx.js';

/**
 * Every geometry needs the attribute aBody (see bodyData): x = light that reaches the spot (1 = open), y = how loose it hangs (hair, capes).
 * Mask texture: red = team colour, green = accent colour (glows on the machines), blue = light and shade of the cloth, half = unchanged.
 */
const VERTEX_HEAD = /* glsl */ `
attribute vec2 aBody; uniform vec3 uHair, uSway; uniform float uTime; varying float vShade;`;
const VERTEX_REST = /* glsl */ `
#include <begin_vertex>
vShade = aBody.x;
{ // hair stands on end: in the space of the standing body, metres
  float k = smoothstep(uHair.x, uHair.y, position.y) * uHair.z;
  transformed += k * vec3(position.x * 1.1, 0.13 + 0.11 * sin(position.x * 118.0 + 1.0) * sin(position.z * 97.0), position.z * 1.1);
}`;
const VERTEX_POSED = /* glsl */ `
#include <skinning_vertex>
if (aBody.y > 0.0) transformed += aBody.y * (uSway + vec3(0.12, 0.05, 0.12) * length(uSway) * sin(uTime * 11.0 - position.y * 16.0 + position.x * 7.0));`;
const FRAGMENT_HEAD = /* glsl */ `
uniform sampler2D uMask; uniform vec3 uMain, uTrim, uRim, uFlashColor, uLook; uniform vec4 uState; uniform float uFlash; varying float vShade;
// uLook: glow of the accent, strength of the rim, brightness.  uState: frost, sparks, soot, ghost
float kitDots(vec2 p) { ivec2 i = ivec2(mod(p, 4.0)); int k = i.x + i.y * 4; int b[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(b[k]) + 0.5) / 16.0; }`;
const FRAGMENT_COLOR = /* glsl */ `
#include <color_fragment>
if (uState.w > 0.0 && kitDots(gl_FragCoord.xy) < uState.w) discard;
{
  vec3 kit = texture2D(uMask, vMapUv).rgb; float cloth = kit.b * 2.0;
  diffuseColor.rgb = mix(diffuseColor.rgb, uMain * cloth, kit.r);
  diffuseColor.rgb = mix(diffuseColor.rgb, uTrim * cloth, kit.g);
  diffuseColor.rgb *= vShade * uLook.z;
  totalEmissiveRadiance += uTrim * kit.g * uLook.x;
}`;
const FRAGMENT_LIGHT = /* glsl */ `
{
  float face = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), up = smoothstep(-0.35, 0.65, dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  outgoingLight *= 1.0 - 0.55 * (1.0 - smoothstep(0.1, 0.36, face)) * (1.0 - up);
  outgoingLight += uRim * uLook.y * smoothstep(0.5, 0.64, 1.0 - face) * up;
  float grey = dot(outgoingLight, vec3(0.3, 0.59, 0.11)), open = (1.0 - face) * (1.0 - face);
  outgoingLight = mix(outgoingLight, vec3(0.4, 0.78, 1.0) * (grey * 0.95 + 0.22) + vec3(0.55, 0.85, 1.0) * open, uState.x);
  outgoingLight = mix(outgoingLight, outgoingLight * 0.45 + uFlashColor * (0.1 + 1.5 * open), uState.y);
  outgoingLight *= 1.0 - uState.z * (0.78 + 0.16 * sin(vMapUv.x * 90.0) * sin(vMapUv.y * 90.0));
  outgoingLight = mix(outgoingLight, uFlashColor, uFlash);
}
#include <opaque_fragment>`;

export function createKits(THREE) {
  const ramp = toonRamp(3, 0.05);
  return {
    /** @param {{map:any, mask:any, main:string, trim:string, rim?:string, glow?:number, light?:number}} o main = team colour, glow: how much the accent shines by itself */
    make({ map, mask, main, trim, rim = '#6eb8ff', glow = 0, light = 1 }) {
      const u = { uMask: { value: mask }, uMain: { value: new THREE.Color(main) }, uTrim: { value: new THREE.Color(trim) }, uRim: { value: new THREE.Color(rim) }, uFlashColor: { value: new THREE.Color('#ffffff') }, uLook: { value: new THREE.Vector3(glow, 0.55, light) }, uState: { value: new THREE.Vector4() }, uFlash: { value: 0 }, uHair: { value: new THREE.Vector3(1.5, 1.7, 0) }, uSway: { value: new THREE.Vector3() }, uTime: { value: 0 } };
      const material = new THREE.MeshToonMaterial({ map, gradientMap: ramp, side: THREE.DoubleSide });
      material.name = 'kit';
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, u);
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>' + VERTEX_HEAD).replace('#include <begin_vertex>', VERTEX_REST).replace('#include <skinning_vertex>', VERTEX_POSED);
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>' + FRAGMENT_HEAD).replace('#include <color_fragment>', FRAGMENT_COLOR).replace('#include <opaque_fragment>', FRAGMENT_LIGHT);
      };
      material.customProgramCacheKey = () => 'lof-kit-1';
      return { material, u };
    },
    dispose() { ramp.dispose(); },
  };
}

/** The attribute aBody. shade: Float32Array or null. loose(x, y, z): 0..1 for spots that swing behind, in metres of the standing body. */
export function bodyData(THREE, geometry, shade = null, loose = null) {
  const p = geometry.attributes.position, out = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { out[i * 2] = shade ? shade[i] : 1; out[i * 2 + 1] = loose ? Math.min(1, Math.max(0, loose(p.getX(i), p.getY(i), p.getZ(i)))) : 0; }
  geometry.setAttribute('aBody', new THREE.BufferAttribute(out, 2));
}
