// Small things out of simple shapes with painted corners: chickens, eggs, hats and whatever a boon hangs on a body.
//
//   const geometry = sculpt((add) => { add(sphere(0.1), '#f6ead2', { top: 1.1, bottom: 0.7, team: 1, glow: 0, bone: 0 }) });
//
// Attributes: position normal color, look (x = share of team colour, y = glow), and skinIndex + skinWeight when a bone is given.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { patchMaterial } from '../../../../shared/gfx.js';

const tint = new THREE.Color();
export function sculpt(fn) {
  const parts = [];
  fn((geometry, color, { top = 1.12, bottom = 0.66, team = 0, glow = 0, bone = -1, round = false } = {}) => {
    if (geometry.index) geometry = geometry.toNonIndexed();
    for (const name in geometry.attributes) if (name !== 'position' && !(name === 'normal' && round)) geometry.deleteAttribute(name);
    if (!round) geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox, at = geometry.attributes.position, n = at.count, colors = new Float32Array(n * 3), look = new Float32Array(n * 2);
    tint.set(color);
    for (let i = 0; i < n; i++) {
      const k = bottom + (top - bottom) * ((at.getY(i) - min.y) / Math.max(0.001, max.y - min.y));
      colors.set([tint.r * k, tint.g * k, tint.b * k], i * 3);
      look.set([team, glow], i * 2);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('look', new THREE.BufferAttribute(look, 2));
    if (bone >= 0) {
      const index = new Uint16Array(n * 4), weight = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) (index[i * 4] = bone), (weight[i * 4] = 1);
      geometry.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
      geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
    }
    parts.push(geometry);
  });
  const out = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return out;
}
export const sphere = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h);
export const tube = (top, bottom, height, sides = 10, open = false) => new THREE.CylinderGeometry(top, bottom, height, sides, 1, open);
export const cone = (r, height, sides = 8) => new THREE.ConeGeometry(r, height, sides);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const ring = (r, thick, sides = 6, around = 20, arc = Math.PI * 2) => new THREE.TorusGeometry(r, thick, sides, around, arc);
/** Flat outline with a little depth. */
export function cutout(points, depth, bevel = 0.012) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2);
}
export const feather = (w, h) => [[-w * 0.35, 0], [-w, h * 0.35], [-w * 0.85, h * 0.72], [0, h], [w * 0.85, h * 0.72], [w, h * 0.35], [w * 0.35, 0]];
export const star = (r, inner = 0.45, points = 5) => Array.from({ length: points * 2 }, (_, i) => [Math.sin((i / points) * Math.PI) * (i % 2 ? r * inner : r), Math.cos((i / points) * Math.PI) * (i % 2 ? r * inner : r)]);

/** The one material of all these things. Every object that needs its own flash or team colour takes a copy. */
export function trinketMaterial({ gold = false, fade = false } = {}) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: gold ? 0.28 : 0.72, metalness: gold ? 0.85 : 0, envMapIntensity: gold ? 1.5 : 0.8 });
  const live = { uTeam: { value: new THREE.Color(1, 1, 1) }, uHot: { value: new THREE.Vector4(1, 1, 1, 0) }, uGone: { value: 0 }, uShine: { value: gold ? 0.25 : 0.16 } };
  patchMaterial(material, 'trinket', {
    uniforms: live, vertexHead: 'attribute vec2 look; varying vec2 vLook;', world: 'vLook = look;',
    fragmentHead: 'varying vec2 vLook; uniform vec3 uTeam; uniform vec4 uHot; uniform float uGone; uniform float uShine;',
    color: `if (uGone > 0.001 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) < uGone) discard;
      diffuseColor.rgb = mix(diffuseColor.rgb, uTeam * (dot(diffuseColor.rgb, vec3(0.33)) * 1.25), vLook.x);`,
    light: `float thinT = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
      outgoingLight += diffuseColor.rgb * (vLook.y * 2.6 + uShine) + (diffuseColor.rgb * 0.6 + 0.08) * thinT * thinT * 0.7;
      outgoingLight = mix(outgoingLight, uHot.rgb, uHot.a * (0.4 + 0.6 * thinT));`,
  });
  material.userData.live = live;
  return material;
}
